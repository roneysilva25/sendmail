const express = require("express");
const bodyParser = require("body-parser");
const dotenv = require("dotenv").config();
const path = require("path");
const cors = require("cors")
const axios = require("axios")
const { parsePhoneNumberFromString } = require('libphonenumber-js');

const PORT = process.env.PORT || undefined;
const app = express();

app.use(cors())

async function sendEmailBrevoTemplate(to, templateId, params) {
    try {
        const response = await axios.post("https://api.brevo.com/v3/smtp/email", {
            sender: {
                name: "BuildMate",
                email: "naoresponda@buildmate.com.br"
            },
            to: [{ email: to }],
            templateId: templateId,
            params: params
        }, {
            headers: {
                "api-key": process.env.BREVO_API_KEY,
                "Content-Type": "application/json",
                "Accept": "application/json"
            }
        });
        console.log(`Email enviado para ${to}:, ${response.status}`);
    } catch (error) {
        console.error("Erro ao enviar email via Brevo (template):", error.response?.data || error.message);
    }
}

function formatNumber(numero) {
  const phoneNumber = parsePhoneNumberFromString(numero, 'BR');
  return phoneNumber ? phoneNumber.formatNational() : numero;
}

app.use(bodyParser.urlencoded({extended:false}));

app.post("/", (req, res) => {
    const {
        name,
        tel,
        email,
        company,
        role,
        erp,
        message
    } = req.body;

    const userParams = {
    firstName: name?.split(" ")[0],
    name: name,
    tel: formatNumber(tel),
    email: email,
    company: company,
    role: role,
    erp: erp,
    message: message || "Sem mensagem."

    };

    // Enviar para a empresa (modo texto ou outro template, opcional)
    sendEmailBrevoTemplate("contato@buildmate.com.br",8, userParams);

    // Enviar confirmação para o usuário usando o modelo do Brevo
    sendEmailBrevoTemplate(email,7, userParams);

    res.json({ status: 200, message: "Mensagem enviada com sucesso." });
});

app.listen(PORT, () => {
    console.log("Running on port " + PORT);
})