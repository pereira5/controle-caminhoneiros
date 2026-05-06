const Anthropic = require("@anthropic-ai/sdk");
const express = require("express");
const cors = require("cors");

const app = express();
app.use(cors({ origin: "http://localhost:3000" }));
app.use(express.json());

const client = new Anthropic();

app.post("/api/chat", async (req, res) => {
  const { messages, registros } = req.body;

  const contextData =
    registros && registros.length > 0
      ? `\n\nRegistros atuais no sistema (${registros.length} total):\n${registros
          .map(
            (r) =>
              `- ${r.tipo.toUpperCase()} | ${r.dataHora} | Motorista: ${r.motorista} | Placa: ${r.placa} | Transportadora: ${r.transportadora} | Operação: ${r.operacao} | Cliente: ${r.cliente}${r.ajudante ? ` | Ajudante: ${r.ajudante}` : ""}`
          )
          .join("\n")}`
      : "\n\nNenhum registro no sistema ainda.";

  try {
    const response = await client.messages.create({
      model: "claude-opus-4-7",
      max_tokens: 1024,
      system: [
        {
          type: "text",
          text: `Você é um assistente especializado em controle de acesso de caminhoneiros e logística de transporte. Você ajuda a gerenciar e analisar registros de entrada e saída de caminhões em um pátio ou depósito.

Suas capacidades incluem:
- Responder perguntas sobre motoristas, transportadoras e veículos registrados
- Analisar padrões de operações (carga, descarga, manutenção)
- Fornecer estatísticas e insights sobre o fluxo de veículos
- Identificar irregularidades ou situações que merecem atenção
- Ajudar a localizar registros específicos por motorista, placa ou transportadora

Responda sempre em português brasileiro de forma clara, objetiva e profissional.
Quando apresentar listas ou dados, use formatação organizada.`,
          cache_control: { type: "ephemeral" },
        },
        {
          type: "text",
          text: `Dados atuais do sistema:${contextData}`,
        },
      ],
      messages: messages,
    });

    const textBlock = response.content.find((b) => b.type === "text");
    res.json({
      reply:
        textBlock?.text || "Desculpe, não consegui processar sua mensagem.",
      usage: response.usage,
    });
  } catch (error) {
    console.error("Erro na API Claude:", error.message);
    res
      .status(500)
      .json({ error: "Erro ao consultar a IA. Verifique a chave da API." });
  }
});

const PORT = process.env.PORT || 3001;
app.listen(PORT, () =>
  console.log(`Servidor IA rodando em http://localhost:${PORT}`)
);
