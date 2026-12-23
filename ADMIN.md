# Gestão privada do catálogo

O endereço `/admin` serve o formulário de entrada, sem links no catálogo público. A aplicação não contém credenciais nem permite criar contas. Sem ligação configurada a entrada fica desativada e o catálogo usa os dados incluídos no site.

## Ativação pelo proprietário

1. Num projeto Supabase dedicado, executar uma vez `supabase/migrations/202612210001_catalogo.sql` pelo SQL Editor. Não usar um projeto de terceiros. A tabela pública contém apenas a edição publicada, nunca emails, sessões ou rascunhos.
2. Em Authentication, ativar email e palavra-passe, desativar inscrições públicas e configurar a política de palavras-passe e os limites de tentativas. Criar as contas individuais em Authentication → Users. Confirmar a identidade do titular antes de conceder permissões. Não partilhar palavras-passe.
3. No Table Editor, em `zg_equipa`, inserir o UUID da conta em `utilizador` e escolher `admin` ou `editor` em `perfil`. Só o proprietário do projeto deve ter acesso ao Table Editor. Uma conta sem linha não pode publicar. Para revogar o acesso, remover a linha: a função volta a verificar o perfil em cada publicação. Encerrar também as sessões em Authentication.
4. Nas variáveis de ambiente de compilação do alojamento (localmente, `.env.local`), definir `VITE_SUPABASE_URL` e `VITE_SUPABASE_PUBLISHABLE_KEY` com o URL e a **chave publicável** do projeto. Todas as variáveis `VITE_` são públicas: nunca usar `service_role`, chave secreta ou palavra-passe. Compilar e publicar com HTTPS. `vercel.json` encaminha `/admin` para a aplicação. Noutro servidor, configurar o mesmo encaminhamento sem redirecionar a URL.
5. Abrir `/admin`, confirmar que as contas têm os separadores corretos e testar primeiro numa cópia de desenvolvimento. Não há publicação automática ao editar. A sessão e as alterações pendentes vivem só na memória do separador. Ao sair, fechar ou recarregar, é necessário voltar a entrar.

## Utilização

- **Editor:** escolhe a secção e altera fotografias, descrições, ordem dos artigos, grupos de tamanhos e preços inteiros em MT. Os acessórios têm um só preço. Os dois modelos originais de sapatos partilham a grelha; cada par é introduzido manualmente, sem conversões automáticas.
- **Administrador:** também muda capas e legendas, cores, ordem das secções, números nacionais de 9 dígitos e moradas. A numeração do índice é recalculada. Usar fundos claros e títulos escuros.
- **Fotografias:** usar imagens autorizadas em JPG, PNG ou WebP até 10 MB. O painel recorta ao centro e converte para WebP (520 × 520 nos produtos; 1128 × 752 nas capas). Conferir o recorte antes de publicar. Para a página de abertura e a fotografia da loja, usar o Estúdio.
- **Publicar:** requer internet. A primeira publicação parte das 34 referências e 10 secções existentes. Uma edição concorrente é recusada: anotar as mudanças, sair e reaplicar sobre a versão mais recente. Só existe uma versão no servidor; fazer cópias de segurança antes de grandes mudanças. Não introduzir dados privados nos campos publicados.
- **Catálogo:** ao abrir ou recuperar a ligação, procura uma versão mais recente e guarda os dados e fotos publicados no Cache Storage. Sem ligação, usa a última versão guardada ou, se indisponível, os dados incluídos no site. O painel não é guardado como página offline. A implantação inicial requer nova compilação; as publicações seguintes no painel não precisam dela.

## Verificação local

`npm ci`, `npx tsc --noEmit`, `npm run build`, `node --experimental-strip-types --test tests/*.test.mjs`. Os testes de permissões executam a migração em PostgreSQL local (PGlite) com identidades simuladas, sem chamar o projeto real.

## Estúdio visual

Aplicar também `supabase/migrations/202612210002_visual.sql` após a migração inicial. Esta versão mantém a função anterior para os editores; só os administradores podem publicar o campo `visual`. A publicação do design e dos dados é atómica. As imagens já preparadas para a web são guardadas na mesma edição, não as fotografias originais.

Em **Estúdio**, selecionar um texto na pré-visualização ou escolher **Área → Elemento**. Os campos de tamanho vazios usam os valores responsivos originais. **Hero** permite substituir a campanha, alternar os efeitos ou usar apenas a imagem de uniforme. Para manter a comparação, enviar fotografias alinhadas de ambas as versões. **Rodapé** controla a fotografia, o fundo e o número de contactos inicialmente visíveis. Os restantes números continuam públicos em «Ver mais». Desfazer e refazer operam sobre as últimas 20 alterações da sessão antes de publicar. A pré-visualização não publica nem guarda rascunhos no dispositivo.


## Adicionar produtos

Depois das duas migrações anteriores, aplicar `supabase/migrations/202612210003_produtos.sql` antes de disponibilizar esta versão. A migração substitui apenas a função de publicação: não altera preços, fotografias ou produtos já guardados.

Em **Produtos**, escolher a secção e carregar em **Adicionar produto**. Introduzir um nome único na secção e um preço em MT. A fotografia é opcional. É possível configurar grupos de tamanhos, ordenar a ficha e cancelar apenas o novo artigo antes de publicar. Acessórios têm um preço único; novos modelos de sapatos recebem os seus próprios pares e preços, sem afetar a grelha dos dois originais. O administrador também pode personalizar a tipografia do artigo no Estúdio.

A publicação inclui todas as edições pendentes. O número de artigos deixa de ser fixo, mantendo o limite global de tamanho da edição e a proteção contra remoção de artigos já publicados. Produtos novos são carregados na pesquisa, nas secções e na cópia offline ao reabrir o site com internet.

## Páginas de escolas

Aplicar `supabase/migrations/202612210004_paginas.sql` depois das anteriores. Em **Páginas** (apenas administradores), indicar o nome e confirmar o endereço antes de criar. Usar 3 a 60 letras minúsculas sem acentos, números ou hífen interior. O endereço é fixo. A nova página começa em rascunho e copia a última edição publicada do catálogo geral, com o nome da escola no selo da campanha. As alterações futuras são independentes.

- **Editar** abre os produtos da página. Selecionar os artigos visíveis, ajustar preços, tamanhos e fotos, adicionar produtos e personalizar no Estúdio. As secções sem produtos visíveis desaparecem também da navegação e da pesquisa. Manter pelo menos um artigo visível.
- **Guardar rascunho** guarda sem ativar o link. **Publicar página** torna a edição acessível a quem conhecer o endereço. Em Páginas, usar **Copiar link**. **Despublicar** desativa o endereço e guarda a edição como rascunho. Uma cópia já aberta ou partilhada não pode ser apagada à distância.
- Abrir **Páginas → Catálogo principal → Editar** para voltar a editar o catálogo geral. Guardar primeiro as alterações locais.

Os links são partilháveis e não constituem autenticação. Não há índice público das escolas nem ligações internas para o catálogo geral. A instrução `noindex` pede a exclusão dos motores de pesquisa; não impede adivinhar endereços, escrever `/` ou usar o histórico do navegador. Cada escola guarda apenas a resposta pública do seu próprio link. Uma cópia já descarregada continua acessível sem rede; quando o servidor confirma a despublicação, a página remove a cópia local na próxima consulta.

## Carregamento e cópia offline

Publicar **toda a pasta `dist/`** gerada por `npm run build`, não apenas `index.html`. O Vite gera ficheiros com hash em `assets/` e prepara `sw.js` com os recursos públicos da mesma versão, incluindo os ficheiros de `public/emmanuel/`. As imagens fora da área inicial carregam a pedido. Abrir cada link uma primeira vez online no mesmo navegador e aguardar «Catálogo disponível offline» no rodapé. Reabrir esse mesmo endereço ou instalá-lo no dispositivo. Os dados são atualizados ao abrir e ao recuperar a rede. Limpar o armazenamento do site, usar navegação privada ou ficar sem espaço pode eliminar a cópia. O painel, a sincronização e serviços externos como mapas e WhatsApp requerem rede. Não aplicar cache imutável ao HTML, ao worker ou às fotos sem hash das escolas.

## Guardar PDF

O botão **Guardar PDF** (ou **PDF** nos ecrãs pequenos) exporta a edição visível do catálogo público, sem aplicar filtros da pesquisa. A geração é local, sem enviar fotos ou dados para um serviço de conversão. O módulo de exportação é carregado a pedido e incluído na cópia offline. Aguardar a indicação no rodapé antes de desligar a rede. O PDF inclui a data da edição, os artigos publicados, os preços em MT, os tamanhos e os contactos. O ficheiro guardado é independente do site: após uma atualização de preços é necessário descarregá-lo novamente. Despublicar uma página não revoga os PDF já partilhados.
