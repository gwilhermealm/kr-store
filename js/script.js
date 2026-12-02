

let valorcarrinho =0

//menu lateral
function abrirFecharMenu() {
    const menu = document.getElementById('menu-lateral');
    const overlay = document.getElementById('overlay-menu');
    
    if (menu && overlay) {
        menu.classList.toggle('hidden');
        overlay.classList.toggle('hidden');
    }
}








//redenrizaçao de produtos
async function renderizarProdutos() {
    const containers = Object.fromEntries(
        Array.from(document.querySelectorAll('.cards-Produtos'))
            .map(container => [container.id.replace(/^container-/, ''), container])
    );

    const { data: produtos, error } = await db
        .from('produtos')
        .select('id, nome, preco, imagem_url, categoria, ativo, descricao');

    if (error) {
        console.error('Erro ao carregar produtos:', error.message);
        return;
    }

    Object.values(containers).forEach(container => {
        if (container) {
            container.innerHTML = '';
        }
    });

    const normalizarCategoria = categoria => categoria
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .toLowerCase();

    const categoriaParaContainer = {
        conjunto: 'conjuntos',
        conjuntos: 'conjuntos',
        vestido: 'vestidos',
        vestidos: 'vestidos',
        masculino: 'masculino',
        infantil: 'infantil',
        camiseta: 'camisetas',
        camisetas: 'camisetas',
        camisa: 'camisetas',
        camisas: 'camisetas',
        calca: 'masculino',
        calcas: 'masculino',
        tenis: 'masculino',
        sapatos: 'masculino',
        bone: 'masculino',
        polo: 'masculino',
        regata: 'masculino',
        regatas: 'masculino',
        longa: 'masculino',
        chinelos: 'masculino',
        bermuda: 'masculino',
        shorts: 'masculino',
        moleton: 'masculino',
        moletons: 'masculino',
        acessorios: 'masculino'
    };

    // 2. Faz o loop nos produtos
    produtos.forEach(produto => {
        // Cria o HTML do card exatamente como o seu estilo original
         // Se o produto estiver inativo, ele está esgotado.
        const isEsgotado = !produto.ativo;
        const categoriaNormalizada = normalizarCategoria(produto.categoria || '');
        const descricao = String(produto.descricao || '').replace(/[&<>"']/g, caractere => ({
            '&': '&amp;',
            '<': '&lt;',
            '>': '&gt;',
            '"': '&quot;',
            "'": '&#39;'
        })[caractere]);
        const cardHTML = `
                <div class="card-produto ${isEsgotado ? 'produto-esgotado' : ''}">
                    <div class="img-card">
                        <img src="${produto.imagem_url}" alt="${produto.nome}">
                    </div>
                    <div class="info-card">
                        <h3>${produto.nome}</h3>
                        <p class="preco">R$ ${produto.preco.toFixed(2).replace('.', ',')}</p>
                        <p class="descricao-produto">descriçao: ${descricao}</p>
                        
                        <button 
                            class="btn-adc-carrinho" 
                            ${isEsgotado ? 'disabled' : ''}
                            onclick="adicionarAoCarrinho('${produto.id}', '${produto.nome}', ${produto.preco}, '${produto.imagem_url}')"
                        >
                            ${isEsgotado ? 'Esgotado' : 'Adicionar ao carrinho'}
                        </button>
                    </div>
                </div>
            `;

        // Compatibiliza categorias novas e antigas com as secoes do HTML.
        const categoria = categoriaParaContainer[categoriaNormalizada]
            || (containers[categoriaNormalizada] ? categoriaNormalizada : 'camisetas');

        if (containers[categoria]) {
            containers[categoria].innerHTML += cardHTML;
        }
    });
    const primeiraCategoriaComProdutos = Object.entries(containers)
        .find(([, container]) => container?.children.length > 0);
    mostrarsecao(primeiraCategoriaComProdutos?.[1]?.id || 'container-camisetas');
}

document.addEventListener('DOMContentLoaded', renderizarProdutos);

function mostrarsecao(idsecao) {
    const secoes = document.querySelectorAll('.cards-Produtos');
    
    secoes.forEach(secao => {
    secao.style.display = 'none';
  });

     const secaoParaMostrar = document.getElementById(idsecao);
 if (secaoParaMostrar) {
        secaoParaMostrar.style.display = 'flex';
    } else {
        console.error("Seção não encontrada: " + idsecao);
    }

}

function abrirFecharCarrinho() {
    const carrinho = document.getElementById('carrinho-lateral');
    carrinho.classList.toggle('hidden');
}

// Opcional: Fechar o carrinho se clicar fora dele (melhora a experiência)
window.onclick = function(event) {
    const carrinho = document.getElementById('carrinho-lateral');
    const iconeCarrinho = document.querySelector('.cardcout');
    
    // Se o clique não foi no carrinho nem no botão de abrir, fecha o carrinho
    if (!carrinho.contains(event.target) && !iconeCarrinho.contains(event.target) && !carrinho.classList.contains('hidden')) {
        carrinho.classList.add('hidden');
    }
} 




let carrinho = JSON.parse(localStorage.getItem('carrinho_krstore')) || [];

function adicionarAoCarrinho(id, nome, preco, imagem) {
    const itemExistente = carrinho.find(item => String(item.id) === String(id));
    
    if (itemExistente) {
        itemExistente.quantidade += 1;
    } else {
        const novoItem = {
            id: id,
            chave: String(id),
            nome: nome,
            preco: preco,
            imagem: imagem,
            quantidade: 1
        };
        carrinho.push(novoItem);
    }

    // Salva no LocalStorage e atualiza a interface
    salvarCarrinho();
    atualizarInterfaceCarrinho();
    
    // Feedback visual opcional
    const Toast = Swal.mixin({
        toast: true,
        position: 'top-end',
        showConfirmButton: false,
        timer: 1500
    });
    Toast.fire({ icon: 'success', title: 'Produto adicionado!' });
}

function salvarCarrinho() {
    localStorage.setItem('carrinho_krstore', JSON.stringify(carrinho));
}


function atualizarInterfaceCarrinho() {
    const containerItens = document.getElementById('carrinho-itens');
    const contador = document.querySelector('.contador');
    const totalElemento = document.getElementById('cart-total');
    
    containerItens.innerHTML = '';
    let totalGeral = 0;
    let totalItens = 0;

    carrinho.forEach(item => {
        totalGeral += item.preco * item.quantidade;
        totalItens += item.quantidade;
       
      

        containerItens.innerHTML += `
    <div class="item-carrinho" style="display: flex; gap: 10px; margin-bottom: 15px; border-bottom: 1px solid #eee; padding-bottom: 10px;">
        <img src="${item.imagem}" style="width: 50px; height: 50px; object-fit: cover; border-radius: 5px;">
        <div style="flex: 1;">
            <p style="font-size: 12px; font-weight: bold; margin: 0;">${item.nome}</p>
            <p style="font-size: 12px; margin: 0;">${item.quantidade}x R$ ${item.preco.toFixed(2)}</p>
        </div>
        <button onclick="removerDoCarrinho('${item.chave}')" style="background: none; border: none; color: #fb1601; cursor: pointer;">
            <span class="material-symbols-outlined">delete</span>
        </button>
    </div>
`;
    });


  

    // ... (resto do código de atualização do totalElemento e contador)
    contador.innerHTML = totalItens;
    totalElemento.innerText = `R$ ${totalGeral.toFixed(2).replace('.', ',')}`;
    valorcarrinho=totalGeral
    console.log(valorcarrinho)
}

function removerDoCarrinho(index) {
    carrinho = carrinho.filter(item => item.chave !== index);
    salvarCarrinho();
    atualizarInterfaceCarrinho();
}

// Chame ao carregar a página para o carrinho não iniciar vazio se houver dados salvos
document.addEventListener('DOMContentLoaded', atualizarInterfaceCarrinho);

//funçao lançar toast promoçao

function finalizarCarrinho() {
    if (carrinho.length === 0) {
        Swal.fire({
            icon: 'info',
            title: 'Carrinho vazio',
            text: 'Adicione pelo menos um produto antes de finalizar o pedido.',
            confirmButtonColor: '#000000'
        });
        return;
    }

    window.location.href = 'pagamento.html';
}