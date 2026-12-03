# Horta Ancestral Ubuntu — versão 1.0.0

Portal comunitário e questionário participativo. HTML, CSS, JavaScript e Google Apps Script; sem dependências externas de interface. A prévia `Index.html` funciona localmente com dados fictícios; o formulário publicado utiliza `google.script.run` e armazena dados no Google Sheets. Nenhum armazenamento persistente no dispositivo.

## 1. Antes de publicar

A comunidade deve validar os textos, os campos e a nomenclatura dos três espaços, identificar o responsável pelo tratamento, fornecer um canal de privacidade funcional e definir retenção, acesso, exclusão e resposta a incidentes. Dados religiosos associados a pessoas identificáveis são sensíveis (LGPD, arts. 5 e 11). O aviso e o aceite são uma implementação preliminar, não certificação jurídica. Não solicite segredos de tradição. Não compartilhe dados identificáveis nem autorize publicação por este aceite. Mantenha os contatos opcionais. Defina quem pode responder e quais dados são necessários. Não disponibilize a planilha publicamente; limite editores e use autenticação multifator na conta proprietária.

## 2. Configurar

1. Crie uma planilha Google Sheets vazia na conta institucional responsável. Copie o ID que aparece entre `/d/` e `/edit` no endereço.
2. Na planilha, abra **Extensões > Apps Script**. Substitua o conteúdo de `Código.gs` pelo arquivo `Code.gs`. Crie um arquivo HTML com o nome `Index` e cole todo o conteúdo de `Index.html`.
3. Em **Configurações do projeto > Propriedades do script**, adicione:

| Propriedade | Valor |
|---|---|
| SPREADSHEET_ID | ID da planilha criada |
| PRIVACY_CONTROLLER | Nome verdadeiro do responsável pelo tratamento |
| PRIVACY_CONTACT | Canal real para exercício de direitos e contato |
| PRIVACY_RETENTION | Prazo ou critério de retenção validado pela comunidade |
| PRIVACY_VERSION | Identificador do aviso validado, por exemplo `1.0` |
| FORM_ENABLED | `false` durante a configuração |

4. Salve. Selecione `prepararBase_` no seletor de funções e execute pelo editor. Autorize a conta proprietária. As quatro abas são criadas automaticamente. Se a função não aparecer no seletor, use temporariamente no editor `function prepararBaseManual(){prepararBase_();}`; execute-a e **remova essa função pública antes de implantar**.
5. Confira as abas, os cabeçalhos e as permissões. Não renomeie cabeçalhos ou abas. A aba padrão vazia pode ser removida manualmente. Defina o fuso horário da planilha como São Paulo.
6. Com as condições de privacidade atendidas, mude `FORM_ENABLED` para `true`. Em **Implantar > Nova implantação > Aplicativo da Web**, escolha executar como você (a conta responsável), e acesso **Qualquer pessoa** (inclusive sem login, se permitido pela conta). Copie o endereço `/exec`. Em contas organizacionais a política do administrador pode impedir acesso anônimo.
7. Antes de distribuir, teste em aba anônima com dados fictícios. Confira as quatro abas e o protocolo. Remova os dados fictícios das quatro abas usando o mesmo `id_resposta`. Se mudar código, crie uma nova versão em **Gerenciar implantações**. Alterações nas propriedades são lidas em tempo de execução. Para pausar envios, volte `FORM_ENABLED` para `false`.

Documentação oficial: https://developers.google.com/apps-script/guides/web?hl=pt-br ; https://developers.google.com/apps-script/guides/html ; LGPD: https://www.planalto.gov.br/ccivil_03/_ato2015-2018/2018/lei/l13709compilado.htm

## 3. Estrutura da base

- **Casas**: uma linha por resposta; identificação, tradição livre, contatos, autorizações, data e versão do aviso. O UUID `id_resposta` conecta as abas; não é uma chave única da casa, pois a casa pode responder novamente em outra sessão.
- **Plantas**: uma linha por nome informado; indicação de uso, demanda e escassez. Não inferimos identificação taxonômica.
- **Doacoes**: uma linha por resposta, com disponibilidade e detalhes opcionais.
- **Participacao**: opções booleanas e observação.

Não filtre apenas por tradição para divulgação de resultados. Para análises, use registros filhos com UUID presente em Casas. O Google Sheets não é um banco transacional: o script grava as abas filhas antes da linha de Casas (marcador de conclusão), sob trava, e limpa órfãos do mesmo protocolo na próxima tentativa. Se uma execução for interrompida e não houver reenvio, podem permanecer órfãos: revise-os periodicamente. Para exclusão, remova todas as linhas do UUID nas quatro abas; avalie também cópias, exportações e histórico conforme a política de retenção. O script não automatiza exclusão nem notificação de incidentes.

## 4. Testes antes de divulgar

Teste no celular e no computador: casa vazia; tradição livre; adicionar/remover plantas; seleção sem nome; doação condicional; contato inválido; aceite ausente; revisão e edição; envio; rede interrompida e reenvio; abertura do formulário sem login. Verifique que nenhum contato é usado para comunicações sem autorização. Teste também o bloqueio com FORM_ENABLED=false.

A interface desativa o envio durante a requisição, e o servidor valida tipos, limites, consentimento, versão do aviso e opções. Há proteção básica contra fórmulas em planilhas, campo-armadilha antispam e idempotência por UUID. Não há CAPTCHA, limitação avançada de tráfego ou proteção contra ataques volumétricos; monitorar cotas e avaliar controles adicionais conforme alcance. O teste local não valida implantação real, permissões ou quotas Google. Sem login, não se autentica a identidade da liderança nem se impede envio propositalmente duplicado em outra sessão. O preenchimento permanece em memória enquanto a página está aberta; atualizar/fechar a aba perde o rascunho (decisão de privacidade). Não há envio automático de e-mails. Nenhum dado de produção deve ser usado antes da validação institucional.
