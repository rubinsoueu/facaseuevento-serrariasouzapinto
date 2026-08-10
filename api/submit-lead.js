/**
 * Serverless Proxy Endpoint — Lead B2B Serraria Souza Pinto
 * Rota: /api/submit-lead
 *
 * Protege chaves de API / Webhooks no backend Vercel sem expor dados no navegador.
 */

export default async function handler(req, res) {
  // Apenas aceita POST
  if (req.method !== 'POST') {
    return res.status(405).json({ success: false, message: 'Método não permitido.' });
  }

  try {
    const { nome, empresa, email, whatsapp, tipoEvento, dataPrevista, publicoEstimado, descricaoEvento, website_hp, formStartTime } = req.body;

    // 1. Honeypot check
    if (website_hp && website_hp.trim() !== '') {
      return res.status(400).json({ success: false, message: 'Requisição inválida.' });
    }

    // 2. Time-trap check (mínimo 3 segundos para preencher)
    if (formStartTime && (Date.now() - Number(formStartTime)) < 3000) {
      return res.status(400).json({ success: false, message: 'Envio rápido demais detectado.' });
    }

    // 3. Validação básica de campos obrigatórios
    if (!nome || !empresa || !email || !whatsapp || !tipoEvento || !dataPrevista || !publicoEstimado) {
      return res.status(400).json({ success: false, message: 'Campos obrigatórios ausentes.' });
    }

    // Lead estruturado pronto para envio ao CRM / Salesforce
    const leadPayload = {
      ativo: 'Serraria Souza Pinto (Belo Horizonte/MG)',
      nome: String(nome).substring(0, 100).trim(),
      empresa: String(empresa).substring(0, 100).trim(),
      email: String(email).substring(0, 100).trim(),
      whatsapp: String(whatsapp).substring(0, 30).trim(),
      tipoEvento: String(tipoEvento).substring(0, 50).trim(),
      dataPrevista: String(dataPrevista).substring(0, 50).trim(),
      publicoEstimado: String(publicoEstimado).substring(0, 50).trim(),
      descricaoEvento: descricaoEvento ? String(descricaoEvento).substring(0, 500).trim() : '',
      timestamp: new Date().toISOString()
    };

    // Aqui as variáveis de ambiente secretas (ex: process.env.SALESFORCE_WEBHOOK_URL)
    // são usadas em ambiente seguro no servidor.
    const salesforceWebhook = process.env.SALESFORCE_WEBHOOK_URL;
    if (salesforceWebhook) {
      await fetch(salesforceWebhook, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${process.env.SALESFORCE_API_TOKEN || ''}`
        },
        body: JSON.stringify(leadPayload)
      });
    }

    return res.status(200).json({ success: true, message: 'Lead processado com sucesso.' });

  } catch (error) {
    return res.status(500).json({ success: false, message: 'Erro interno ao processar lead.' });
  }
}
