document.addEventListener("DOMContentLoaded", () => {
 
    const cards = document.querySelectorAll(
        ".card-pizza, .card-Bolo, .card-Pastel, .card-Brotinho"
    );
 
    const bairroSelect = document.getElementById("bairro");
    const totalSpan = document.getElementById("total");
    const entregaSpan = document.getElementById("entrega");
    const btnEnviar = document.getElementById("btnEnviar"); // Corrigido: era form.submit, agora é o botão
 
    const deliveryTax = {
        "Retirada no Local": 0,
        "Cajazeiras": 7,
        "Águas Claras": 10,
        "Centro": 10
    };
 
    // PEGAR PREÇO DO CARD — ignora o span.qtd para não confundir com preço
    function getPreco(card) {
        const spans = card.querySelectorAll("span");
        for (let s of spans) {
            if (s.classList.contains("qtd")) continue; // Corrigido: pula o span de quantidade
            const val = parseFloat(
                s.textContent.replace("R$", "").replace(",", ".").trim()
            );
            if (!isNaN(val) && val > 0) return val;
        }
        return 0;
    }
 
    function atualizarTotal() {
        let total = 0;
 
        cards.forEach(card => {
            const qtdEl = card.querySelector(".qtd");
            const qtd = parseInt(qtdEl?.textContent) || 0; // Corrigido: || 0 aplicado após parseInt
            const preco = getPreco(card);
 
            total += qtd * preco;
        });
 
        const taxa = deliveryTax[bairroSelect.value] || 0;
 
        totalSpan.textContent = (total + taxa).toFixed(2);
        entregaSpan.textContent = taxa.toFixed(2);
    }
 
    function mostrarSabores(card, show) {
        const extras = card.querySelector(".sabores-extra");
        if (extras) extras.style.display = show ? "block" : "none";
    }
 
    function getSabores(card) {
        return Array.from(
            card.querySelectorAll(".extra-sabor:checked")
        ).map(el => el.value.trim()); // .trim() para limpar espaços residuais nos values
    }
 
    // CONTROLE DOS CARDS
    cards.forEach(card => {
 
        const btnMais = card.querySelector(".mais");
        const btnMenos = card.querySelector(".menos");
        const qtdSpan = card.querySelector(".qtd");
 
        if (!btnMais || !btnMenos || !qtdSpan) return;
 
        let qtd = 0;
 
        const checkboxes = card.querySelectorAll(".extra-sabor");
 
        btnMais.addEventListener("click", () => {
            qtd++;
            qtdSpan.textContent = qtd;
            mostrarSabores(card, true);
            atualizarTotal();
        });
 
        btnMenos.addEventListener("click", () => {
            if (qtd > 0) qtd--;
            qtdSpan.textContent = qtd;
 
            if (qtd === 0) {
                mostrarSabores(card, false);
                checkboxes.forEach(cb => cb.checked = false);
            }
 
            atualizarTotal();
        });
 
        // LIMITE DE 3 SABORES
        checkboxes.forEach(cb => {
            cb.addEventListener("change", () => {
                const selecionados = card.querySelectorAll(".extra-sabor:checked");
 
                if (selecionados.length > 3) {
                    cb.checked = false;
                    alert("❌ Você só pode escolher até 3 sabores!");
                }
            });
        });
    });
 
    bairroSelect.addEventListener("change", atualizarTotal);
 
    // STATUS DA LOJA
    function verificarStatus() {
        const agora = new Date();
        const hora = agora.getHours();
        const minuto = agora.getMinutes();
        const tempo = hora * 60 + minuto;
        const dia = agora.getDay();
 
        const status = document.getElementById("statusLoja");
        if (!status) return;
 
        let aberto = false;
 
        // Domingo (0), Terça (2), Sábado (6)
        if ([0, 2, 6].includes(dia)) {
            aberto = tempo >= 17 * 60 + 30 && tempo <= 22 * 60 + 45;
        }
 
        // Segunda (1), Quarta (3), Quinta (4), Sexta (5)
        if ([1, 3, 4, 5].includes(dia)) {
            aberto = tempo >= 18 * 60 && tempo <= 22 * 60 + 45;
        }
 
        status.textContent = aberto ? "🟢 ABERTO AGORA" : "🔴 FECHADO";
        status.style.color = aberto ? "green" : "red";
    }
 
    verificarStatus();
    setInterval(verificarStatus, 60000);
 
    // PEDIDO WHATSAPP — agora escuta o clique no botão (não mais form submit)
    if (btnEnviar) {
        btnEnviar.addEventListener("click", () => {
 
            const nome = document.getElementById("nome")?.value.trim() || "";
            const endereco = document.getElementById("endereco")?.value.trim() || "";
            const bairro = bairroSelect.value;
 
            // Validação: nome obrigatório
            if (!nome) {
                alert("⚠️ Por favor, informe seu nome antes de enviar o pedido.");
                return;
            }
 
            // Validação: pelo menos um item no carrinho
            const temItem = Array.from(cards).some(card => {
                const qtd = parseInt(card.querySelector(".qtd")?.textContent) || 0;
                return qtd > 0;
            });
 
            if (!temItem) {
                alert("🛒 Seu carrinho está vazio! Adicione pelo menos um item.");
                return;
            }
 
            let mensagem = `🍕 *NOVO PEDIDO*\n\n`;
            mensagem += `👤 Nome: ${nome}\n`;
            mensagem += `📍 Endereço: ${endereco}\n`;
            mensagem += `🏘️ Bairro: ${bairro}\n\n`;
            mensagem += `🛒 PEDIDO:\n`;
 
            cards.forEach(card => {
                const qtd = parseInt(card.querySelector(".qtd")?.textContent) || 0;
 
                if (qtd > 0) {
                    const nomeItem = card.querySelector("h3").textContent.trim();
                    const preco = getPreco(card);
                    const extras = getSabores(card);
 
                    mensagem += `\n🍽️ ${nomeItem}`;
                    mensagem += `\nQtd: ${qtd}`;
 
                    if (extras.length) {
                        mensagem += `\nSabores: ${extras.join(", ")}`;
                    }
 
                    mensagem += `\nPreço: R$ ${preco.toFixed(2)}\n`;
                }
            });
 
            mensagem += `\n🚚 Entrega: R$ ${entregaSpan.textContent}`;
            mensagem += `\n💰 TOTAL: R$ ${totalSpan.textContent}`;
 
            const url = `https://wa.me/5571993656073?text=${encodeURIComponent(mensagem)}`;
            window.location.href = url; // Corrigido: window.open é bloqueado em mobile, location.href funciona sempre
        });
    }
 
    atualizarTotal();
});
