import { tr } from "@/lib/i18n";

export interface Message {
  title: () => string;
  text: () => string;
  icon: "error" | "warning" | "info" | "question";
}

/** Mensagens que podem aparecer para todos. A sala guarda só o número: nada de texto livre. Só acrescente no fim. */
export const MESSAGES: Message[] = [
  { icon: "error", title: () => "explorer.exe", text: () => tr("O Windows não pode encontrar o arquivo. Verifique se o nome foi digitado corretamente e tente novamente.", "Windows cannot find the file. Make sure you typed the name correctly, and then try again.") },
  { icon: "error", title: () => tr("Erro de aplicativo", "Application Error"), text: () => tr("A instrução no \"0x77f5b2a1\" fez referência à memória no \"0x00000000\". A memória não pôde ser \"read\". Clique em OK para encerrar o programa.", "The instruction at \"0x77f5b2a1\" referenced memory at \"0x00000000\". The memory could not be \"read\". Click on OK to terminate the program.") },
  { icon: "warning", title: () => "Windows", text: () => tr("O sistema está com pouca memória virtual. Feche alguns programas e tente novamente.", "Your system is low on virtual memory. Close some programs and try again.") },
  { icon: "error", title: () => tr("Erro ao excluir arquivo ou pasta", "Error Deleting File or Folder"), text: () => tr("Não é possível excluir system32: está sendo usado por outra pessoa ou programa.", "Cannot delete system32: It is being used by another person or program.") },
  { icon: "error", title: () => tr("Outlook Express", "Outlook Express"), text: () => tr("Não foi possível conectar-se ao servidor. Conta: 'pop3', Servidor: 'pop3', Protocolo: POP3, Porta: 110, Erro nº: 0x800CCC0D", "The host could not be found. Account: 'pop3', Server: 'pop3', Protocol: POP3, Port: 110, Error Number: 0x800CCC0D") },
  { icon: "warning", title: () => tr("Impressoras", "Printers"), text: () => tr("A impressora está sem papel. Coloque papel e tente novamente.", "The printer is out of paper. Load paper and try again.") },
  { icon: "error", title: () => tr("Disco local (C:)", "Local Disk (C:)"), text: () => tr("Não é possível formatar este volume. Outras pessoas estão usando o computador.", "This volume cannot be formatted. Other people are using the computer.") },
  { icon: "error", title: () => "msnmsgr.exe", text: () => tr("O Windows Messenger executou uma operação ilegal e será fechado.", "Windows Messenger has performed an illegal operation and will be shut down.") },
  { icon: "info", title: () => tr("Assistente para limpeza da área de trabalho", "Desktop Cleanup Wizard"), text: () => tr("Há ícones não usados na área de trabalho. Boa sorte para achar quem os bagunçou.", "There are unused icons on your desktop. Good luck finding who made this mess.") },
  { icon: "warning", title: () => tr("Vírus", "Virus"), text: () => tr("fotos_da_festa.jpg.exe não é uma foto. Mas você já sabia disso.", "party_pics.jpg.exe is not a picture. But you knew that already.") },
];

export const messageAt = (n: number) => MESSAGES[n] ?? MESSAGES[0];
