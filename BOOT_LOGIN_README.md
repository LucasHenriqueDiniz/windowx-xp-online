# Boot e Login do Windows XP

## Implementação

### Boot Animation
- Usa a logo oficial (`/assets/logo-main.png`)
- Animação de loading com 3 barras azuis deslizantes (fiel ao Windows XP)
- Fundo preto com copyright da Microsoft no canto inferior esquerdo
- Som de inicialização do Windows XP
- Duração: ~5 segundos

### Login Screen
- Design fiel ao Windows XP com fundo azul gradiente
- Divisor vertical entre logo e opções de usuário
- Duas opções de login:
  - **Local**: Login direto sem necessidade de nome
  - **Online**: Solicita nome do usuário
- Rodapé com opção "Turn off computer" e informações sobre gerenciamento de contas
- Ícones de usuário personalizados (Cat para Local, Butterfly para Online)

## Fluxo
1. Boot Animation (5s)
2. Login Screen
   - Escolha entre Local ou Online
   - Se Online, digita o nome
3. Home (Desktop do Windows XP)

## Arquivos Criados/Modificados
- `src/components/Boot/BootAnimation.tsx` - Componente de boot atualizado
- `src/components/Boot/boot.css` - Estilos do boot
- `src/components/Login/LoginScreen.tsx` - Tela de login
- `src/components/Login/login.css` - Estilos da tela de login
- `src/app/page.tsx` - Fluxo principal atualizado

## Recursos Utilizados
- Logo: `/assets/logo-main.png`
- Ícones de usuário: `/assets/user-pictures/Cat.png`, `/assets/user-pictures/Butterfly.png`
- Som: Sistema de áudio existente (startup sound)
