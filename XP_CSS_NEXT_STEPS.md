# XP.css Next Steps

## Objetivo

Migrar a library e o showcase de `/components` para usar `xp.css` de forma controlada, sem quebrar o shell multiplayer do projeto.

O ponto principal:

- `xp.css` deve ser usado como base visual para controles nativos e window chrome
- o shell social do projeto continua custom
- a rota `/components` deve virar a referência estável dessa migração

## Estado atual

`xp.css` já foi instalado e importado apenas na rota `/components`.

Arquivos principais já tocados:

- `src/app/components/layout.tsx`
- `src/components/UI/XpButton.tsx`
- `src/components/UI/XpInput.tsx`
- `src/components/UI/XpCheckbox.tsx`
- `src/components/UI/XpRadio.tsx`
- `src/components/UI/XpSelect.tsx`
- `src/components/UI/XpGroupBox.tsx`
- `src/components/UI/XpTabs.tsx`
- `src/components/UI/XpWindowContainer.tsx`
- `src/components/UI/XpWindowTitleBar.tsx`
- `src/components/UI/XpStatusBar.tsx`
- `src/components/UI/XpProgressBar.tsx`
- `src/components/UI/XpTreeView.tsx`

## Problema atual

A migração foi iniciada no caminho certo, mas está incompleta e por isso quebrou consistência visual e alguns previews.

Os principais problemas agora são:

1. wrappers migrados para `xp.css` coexistem com CSS antigo da library
2. o showcase `/components` mistura componentes já migrados com componentes ainda custom
3. alguns wrappers foram simplificados demais e perderam partes úteis da API antiga
4. a página de showcase ainda não documenta claramente o que é `xp.css native` e o que é `custom XP shell`
5. shell extras como `Taskbar`, `StartMenu`, `SystemTray`, `Toolbar`, `AddressBar` continuam com visual manual, então o contraste ficou maior

## Regra de arquitetura

Separar os componentes em dois grupos.

### Grupo A: Native XP.css

Usar `xp.css` com wrappers finos e markup semântico oficial.

Entram aqui:

- Button
- Input
- Textarea
- Checkbox
- Radio
- Select
- GroupBox
- Tabs
- Window
- TitleBar
- StatusBar
- ProgressBar
- TreeView

### Grupo B: Custom Shell

Continuam custom porque `xp.css` não resolve comportamento nem shell completo.

Entram aqui:

- Taskbar
- StartMenu
- SystemTray
- Toolbar
- AddressBar
- ContextMenu
- DesktopIcon
- ListView
- Tooltip balloon
- ScrollBar custom
- ScrollFrame
- ResizeGripper
- multiplayer cursor/presence
- window drag/resize/focus/minimize

## Estratégia correta

Não migrar o app inteiro de uma vez.

A ordem certa é:

1. estabilizar `/components`
2. fechar a library `UI`
3. só depois migrar telas reais

## Fase 1: Estabilizar a rota `/components`

Objetivo:

fazer `/components` voltar a ser uma documentação confiável.

### Tarefas

1. revisar todos os previews quebrados depois da entrada de `xp.css`
2. marcar em cada seção se o componente é:
   - `XP.css`
   - `Custom`
3. padronizar o visual das áreas de preview para não brigarem com o tema do pacote
4. remover qualquer CSS antigo da library que conflite diretamente com o markup oficial do `xp.css`
5. garantir que a página de docs continue bonita, mas sem sobrescrever o tema do pacote

### Resultado esperado

`/components` vira um catálogo tipo docs mesmo:

- preview
- props
- origem do estilo
- nota de uso

## Fase 2: Fechar os wrappers Native XP.css

Objetivo:

deixar os wrappers finos, previsíveis e com API consistente.

### Revisar

#### `XpButton`

- manter `primary`, `pressed`, `disabled`
- mapear `primary` para foco visual sem inventar outro botão
- revisar se `focused` do `xp.css` está sendo aplicado como esperado

#### `XpInput`

- suportar:
  - `text`
  - `password`
  - `textarea`
- expor helper de layout:
  - field-row
  - field-row-stacked

#### `XpCheckbox` e `XpRadio`

- manter id/label corretos
- expor versões em grupo semânticas quando necessário

#### `XpSelect`

- usar o select nativo do `xp.css`
- decidir se `XpComboBox` fica custom ou vira um wrapper separado “not native”

#### `XpTabs`

- manter ARIA correto
- revisar `hidden` nos painéis inativos
- adicionar docs de controlled vs uncontrolled se precisar

#### `XpWindowContainer`

- alinhar completamente com:
  - `.window`
  - `.title-bar`
  - `.title-bar-text`
  - `.title-bar-controls`
  - `.window-body`

#### `XpStatusBar`

- manter `status-bar` + `status-bar-field`
- revisar largura dos campos

#### `XpProgressBar`

- usar `<progress>` puro
- suportar:
  - determinado
  - indeterminado

#### `XpTreeView`

- revisar se `details/summary` está suficiente
- decidir se precisa de um wrapper custom para ícones por nó

## Fase 3: Reavaliar componentes que não combinam com XP.css puro

Alguns componentes não devem ser “forçados” para o `xp.css`.

### Manter custom

- `XpToolbar`
- `XpAddressBar`
- `XpTaskbar`
- `XpSystemTray`
- `XpStartMenu`
- `XpContextMenu`
- `XpListView`
- `XpScrollBar`
- `XpScrollFrame`

### Regra

Esses componentes devem continuar:

- inspirados em Windows XP real
- usando nossos assets
- com lógica própria
- sem tentar encaixar artificialmente no `xp.css`

## Fase 4: Reorganizar a library

Criar uma divisão clara em `src/components/UI`.

### Sugestão

- `native/`
  - wrappers de `xp.css`
- `shell/`
  - componentes do shell XP feitos por nós
- `data-display/`
  - listview, treeview custom se necessário
- `feedback/`
  - tooltip, dialog, message box

Se não quiser mover arquivo agora, pelo menos separar conceitualmente na docs.

## Fase 5: Atualizar a documentação da library

O showcase deve deixar explícito:

### Para cada componente

- nome
- origem visual: `xp.css` ou `custom`
- props
- exemplo mínimo
- quando usar
- quando não usar

### Seções recomendadas

- Native Controls
- Window Chrome
- Shell Components
- Explorer Components
- Feedback
- Multiplayer UI

## Fase 6: Só então migrar telas reais

Quando `/components` estiver estável:

1. migrar `DisplayProperties`
2. migrar `ErrorDialog`
3. migrar `Notepad`
4. migrar `MyComputer`
5. migrar `InternetExplorer`

Regra:

sempre migrar tela real consumindo o componente da library, nunca estilizar direto de novo.

## Checklist imediato para a próxima conversa

1. consertar `/components` depois da migração parcial para `xp.css`
2. revisar wrappers quebrados um por um
3. separar docs entre `Native XP.css` e `Custom`
4. restaurar a consistência visual do showcase
5. não mexer ainda no shell online principal fora da rota `/components`

## Decisão recomendada

Sim, vale usar `xp.css`.

Mas do jeito certo:

- como base dos controles nativos e window chrome
- não como substituto do shell XP multiplayer

O erro seria tentar empurrar `Taskbar`, `StartMenu`, `SystemTray`, `Toolbar`, `AddressBar` e desktop shared para dentro do pacote.

## Arquivos de referência

- `XP_CSS_MIGRATION.md`
- `src/app/components/layout.tsx`
- `src/app/components/page.tsx`
- `src/components/UI/*`
- `src/components/Taskbar/StartMenu.tsx`
- `src/components/Taskbar/StartMenu.css`
- `src/components/UI/XpPrimitives.css`

