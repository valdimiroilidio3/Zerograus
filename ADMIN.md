# Gestão privada do catálogo

O endereço `/admin` serve o formulário de entrada, sem links no catálogo público. A aplicação não contém credenciais nem permite criar contas. Sem ligação configurada a entrada fica desativada e o catálogo usa os dados incluídos no site.

## Ativação pelo proprietário

1. Num projeto Supabase dedicado, executar uma vez `supabase/migrations/202612210001_catalogo.sql` pelo SQL Editor. Não usar um projeto de terceiros. A tabela pública contém apenas a edição publicada, nunca emails, sessões ou rascunhos.
2. Em Authentication, ativar email e palavra-passe, desativar inscrições públicas e configurar a política de palavras-passe e os limites de tentativas. Criar as contas individuais em Authentication → Users. Confirmar a identidade do titular antes de conceder permissões. Não partilhar palavras-passe.
3. No Table Editor, em `zg_equipa`, inserir o UUID da conta em `utilizador` e escolher `admin` ou `editor` em `perfil`. Só o proprietário do projeto deve ter acesso ao Table Editor. Uma conta sem linha não pode publicar. Para revogar o acesso, remover a linha: a função volta a verificar o perfil em cada publicação. Encerrar também as sessões em Authentication.
4. Nas variáveis de ambiente de compilação do alojamento (localmente, `.env.local`), definir `VITE_SUPABASE_URL` e `VITE_SUPABASE_PUBLISHABLE_KEY` com o URL e a **chave publicável** do projeto. Todas as variáveis `VITE_` são públicas: nunca usar `service_role`, chave secreta ou palavra-passe. Compilar e publicar com HTTPS. `vercel.json` encaminha `/admin` para a aplicação. Noutro servidor, configurar o mesmo encaminhamento sem redirecionar a URL.
5. Abrir `/admin`, confirmar que as contas têm os separadores corretos e testar primeiro numa cópia de desenvolvimento. Não há publicação automática ao editar. A sessão e as alterações pendentes vivem só na memória do separador. Ao sair, fechar ou recarregar, é necessário voltar a entrar.

## Utilização

- **Editor:** escolhe a secção e altera fotografias, descrições, ordem dos artigos, grupos de tamanhos e preços inteiros em MT. Os acessórios têm um só preço. Os dois modelos de sapatos partilham a grelha; cada par é introduzido manualmente, sem conversões automáticas.
- **Administrador:** também muda capas e legendas, cores, ordem das secções, números nacionais de 9 dígitos e moradas. A numeração do índice é recalculada. Usar fundos claros e títulos escuros.
- **Fotografias:** usar imagens autorizadas em JPG, PNG ou WebP até 10 MB. O painel recorta ao centro e converte para WebP (520 × 520 nos produtos; 1128 × 752 nas capas). Conferir o recorte antes de publicar. A página de abertura e a fotografia da loja não são editadas neste painel.
- **Publicar:** requer internet. A primeira publicação parte das 34 referências e 10 secções existentes. Uma edição concorrente é recusada: anotar as mudanças, sair e reaplicar sobre a versão mais recente. Só existe uma versão no servidor; fazer cópias de segurança antes de grandes mudanças. Não introduzir dados privados nos campos publicados.
- **Catálogo:** ao abrir ou recuperar a ligação, procura uma versão mais recente e guarda os dados e fotos publicados no Cache Storage. Sem ligação, usa a última versão guardada ou, se indisponível, os dados incluídos no site. O painel não é guardado como página offline. A implantação inicial requer nova compilação; as publicações seguintes no painel não precisam dela.

## Verificação local

`npm ci`, `npx tsc --noEmit`, `npm run build`, `node --experimental-strip-types --test tests/*.test.mjs`. Os testes de permissões executam a migração em PostgreSQL local (PGlite) com identidades simuladas, sem chamar o projeto real.

## Estúdio visual

Aplicar também `supabase/migrations/202612210002_visual.sql` após a migração inicial. Esta versão mantém a função anterior para os editores; só os administradores podem publicar o campo `visual`. A publicação do design e dos dados é atómica. As imagens já preparadas para a web são guardadas na mesma edição, não as fotografias originais.

Em **Estúdio**, selecionar um texto na pré-visualização ou escolher **Área → Elemento**. Os campos de tamanho vazios usam os valores responsivos originais. **Hero** permite substituir a campanha, alternar os efeitos ou usar apenas a imagem de uniforme. Para manter a comparação, enviar fotografias alinhadas de ambas as versões. **Rodapé** controla a fotografia, o fundo e o número de contactos inicialmente visíveis. Os restantes números continuam públicos em «Ver mais». Desfazer e refazer operam sobre as últimas 20 alterações da sessão antes de publicar. A pré-visualização não publica nem guarda rascunhos no dispositivo.
