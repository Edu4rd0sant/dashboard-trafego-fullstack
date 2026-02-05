import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET() {
  try {
    const accessToken = process.env.META_ACCESS_TOKEN;
    const adAccountId = process.env.META_AD_ACCOUNT_ID;

    // 1. Limpeza: Apaga dados antigos para garantir que a lista seja fiel ao Meta atual
    await prisma.campanha.deleteMany({});

    // 2. BUSCA GERAL (SEM FILTRO DE STATUS)
    // Removi o "effective_status=['ACTIVE']" para trazer TODAS (Ativas, Pausadas, Reconhecimento, etc).
    const response = await fetch(
      `https://graph.facebook.com/v18.0/act_${adAccountId}/campaigns?fields=name,id,effective_status,insights.date_preset(maximum){spend,reach,actions}&access_token=${accessToken}`
    );

    const result = await response.json();

    if (result.error) {
      console.error("Erro do Meta:", result.error);
      throw new Error(result.error.message);
    }

    if (!result.data || result.data.length === 0) {
      return NextResponse.json({ message: "Nenhuma campanha encontrada." });
    }

    // Loop de processamento
    for (const campaign of result.data) {
      // Pega os insights (se houver)
      const insightsData = campaign.insights?.data?.[0] || {};
      const actions = insightsData.actions || [];

      // Lógica de Prioridade (Zap > Lead > Contato > Clique)
      const bestAction = 
        actions.find((a: any) => a.action_type === 'onsite_conversion.messaging_conversation_started_7d') || 
        actions.find((a: any) => a.action_type === 'lead') || 
        actions.find((a: any) => a.action_type === 'contact') || 
        actions.find((a: any) => a.action_type === 'link_click');

      // Se for campanha de Reconhecimento, bestAction pode ser null (0 leads), e está tudo bem.
      const leadsCount = bestAction ? parseInt(bestAction.value) : 0;
      
      // Mapeia o status do Meta (ACTIVE, PAUSED, ADSET_PAUSED, etc) para algo legível
      let statusTratado = campaign.effective_status;
      if (statusTratado === 'ADSET_PAUSED') statusTratado = 'PAUSED';

      await prisma.campanha.create({
        data: {
          id: campaign.id,
          nome: campaign.name,
          status: statusTratado, // Salva o status real (ACTIVE, PAUSED, ARCHIVED)
          investimento: parseFloat(insightsData.spend || 0),
          leads: leadsCount,
          alcance: parseInt(insightsData.reach || 0),
          dataReferencia: new Date(),
        },
      });
    }

    return NextResponse.json({ message: "Todas as campanhas sincronizadas!" });
  } catch (error: any) {
    console.error("Erro geral:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}