# Imagens de referência · Catálogo 2027

A chave de cada entrada em [referencias.json](src/data/referencias.json) é o identificador do produto. `origem` indica a fonte, `alt` descreve a imagem e `nota` identifica limitações específicas. Não são fotografias autenticadas dos modelos da loja. As imagens são recortes quadrados em WebP, sem ampliação do original nem inclusão de bordados, texto ou marcas.

## Proveniência e utilização (21/12/2026)

- **22 imagens do Pexels**: o identificador numérico da fotografia corresponde ao ficheiro de `images.pexels.com`, não necessariamente à página de resultados. A [licença](https://www.pexels.com/license/) permite adaptação e [utilização comercial sem atribuição obrigatória](https://help.pexels.com/hc/en-us/articles/360042295174-What-is-the-license-of-the-photos-and-videos-on-Pexels). Não sugerir patrocínio ou aprovação pelas pessoas ou marcas retratadas, não revender cópias sem alteração nem redistribuir como banco de imagens. O cabeçalho da categoria T-shirts usa a versão horizontal da [mesma foto da T-shirt](https://www.pexels.com/photo/white-t-shirt-on-white-surface-12039633/).
- **1 imagem do Burst**: [Children’s Black Beanie, Shopify Partners](https://www.shopify.com/stock-photos/photos/childrens-black-beanie). [Burst Some Rights Reserved](https://www.shopify.com/stock-photos/licenses/shopify-some-rights-reserved) permite adaptação e utilização comercial, sem atribuição obrigatória. Não vender a foto, atribuir falsamente a autoria ou criar um serviço concorrente de imagens.
- **10 recortes de imagens de categoria já existentes**: identificados pelos caminhos locais no manifesto. Não foi encontrada documentação de licença no projeto para esses originais. Confirmar a titularidade e a autorização comercial da loja antes de publicar ou substituir por fotos próprias. Não se presumiu uma licença aberta.

## Substituição por fotografia oficial

Guardar a foto autorizada em `src/assets/produtos/<id>.webp` (quadrada, preferencialmente 480 × 480 px), atualizar a origem, a descrição e a nota no manifesto. Priorizar os bordados, os modelos ZG, a saia macacão e a calça Tervira: as imagens ilustram somente detalhes ou cortes, não comprovam os acabamentos, tecidos ou dimensões. Não editar preços ou tamanhos ao substituir fotografias.

O catálogo e a pesquisa usam o mesmo ficheiro em miniatura e nos detalhes. O build de ficheiro único inclui as imagens no HTML; `loading="lazy"` não reduz o tamanho do download do HTML. Não há pedidos externos para obter estas fotografias.

## Ícones de contacto

Os ícones `apple-maps`, `google-maps` e `whatsapp` identificam os destinos dos links. Fonte: [Dashboard Icons](https://github.com/homarr-labs/dashboard-icons/tree/main/png), [licença Apache 2.0](src/assets/icons/LICENSE.txt). PNGs redimensionados para 72 px e convertidos em WebP. As marcas pertencem aos respetivos titulares.
