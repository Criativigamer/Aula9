import http from 'node:http'
import fs from 'node:fs/promises'

const server = http.createServer(async (request, response) => {
    if(request.url === '/' && request.method === 'GET'){
        const dados_banco = await fs.readFile('./inventario.json', 'utf-8')
        const inventario = JSON.parse(dados_banco)

        console.log("Dados carregados: ", inventario)

        const templateHtml = await fs.readFile('./index.html', 'utf-8')
        // const linhaFalsa = '<tr><td>1</td><td>Espada</td><td>Arma</td><td>1</td></tr>'

        const linhasHtml = inventario.map(item => `
            <tr>
                <td>${item.id}</td>
                <td>${item.nome}</td>
                <td>${item.categoria}</td>
                <td>${item.quantidade}</td>
            </tr>
        `).join('')

        const paginaFinal = templateHtml.replace('{{TABELA}}', linhasHtml)

        response.setHeader('Content-Type', 'text/html; charset=utf-8')
        response.writeHead(200)
        response.end(paginaFinal)
    }
    else if(request.url=="/adicionar" && request.method=="POST"){
        let corpoReq = ''

        request.on('data', (pedaco) =>{//request.on pega as informações do request separadas em "pedacos"
            corpoReq = corpoReq + pedaco.toString()//junta os "pedacos" em uma unica string
        })

        console.log(corpoReq)

        request.on('end', async () =>{
            const formulario = new URLSearchParams(corpoReq)//transforma string em objeto
            const novoNome = formulario.get("nome")//extraí valor de um item do objeto
            const novaCategoria = formulario.get("categoria")
            const novaQuantidade = formulario.get("quantidade")

            const novoItem = {
                id: Date.now(),
                nome: novoNome,
                categoria: novaCategoria,
                quantidade: Number(novaQuantidade)
            }//as chaves fazem ser um código JSON

            console.log(novoItem)

            response.writeHead(302, {'Location': '/'})//302 -> recebeu uma requisição, mas não muda de página
            response.end()
        })
    }
    else {
        response.writeHead(404)
        response.end('<h1>404 - Página não encontrada</h1>')
    }
});

server.listen(3000, () => console.log(`Servidor rodando em http://localhost:3000`))