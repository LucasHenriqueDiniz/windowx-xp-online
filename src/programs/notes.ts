import { tr } from "@/lib/i18n";

/**
 * No Windows de todos ninguém escreve texto livre: cada tecla puxa a próxima letra
 * de um destes textos. A sala guarda só dois números, qual texto e até onde.
 */
export const NOTES: { file: () => string; text: () => string }[] = [
  {
    file: () => tr("trabalho de história", "history homework"),
    text: () => tr(
      "Trabalho de História\n6ª série B\n\nO Descobrimento do Brasil\n\nEm 1500 Pedro Álvares Cabral estava indo para as Índias e errou o caminho. Isso acontece muito quando não tem GPS, que ainda não existia.\n\nQuando ele chegou, já tinha gente aqui. Então, na minha opinião, não foi bem um descobrimento, foi uma visita sem avisar.\n\nConclusão\nConcluo que a professora não vai ler até aqui.\n\nFontes: a enciclopédia que veio no CD do computador.",
      "History homework\nClass 6B\n\nThe Discovery of America\n\nIn 1492 Christopher Columbus was going to India and took a wrong turn. This happens a lot without GPS, which did not exist yet.\n\nWhen he arrived, there were people here already. So in my opinion it was not really a discovery, it was a visit without calling first.\n\nConclusion\nI conclude that the teacher will not read this far.\n\nSources: the encyclopedia CD that came with the computer.",
    ),
  },
  {
    file: () => tr("LEIA-ME", "README"),
    text: () => tr(
      "*** LEIA-ME ***\n\nObrigado por usar este computador.\n\n1. Não desligue pelo botão.\n2. Quem bagunçar a área de trabalho arruma.\n3. A senha é a mesma de sempre.\n4. O computador fica lento quando alguém abre o Paint dezesseis vezes.\n5. Já sabemos quem abriu o Paint dezesseis vezes.\n\nSe algo der errado, espere: ele reinicia sozinho.",
      "*** README ***\n\nThank you for using this computer.\n\n1. Do not turn it off with the button.\n2. Whoever makes a mess of the desktop cleans it up.\n3. The password is the same as always.\n4. The computer gets slow when somebody opens Paint sixteen times.\n5. We already know who opened Paint sixteen times.\n\nIf something goes wrong, wait: it restarts by itself.",
    ),
  },
  {
    file: () => tr("receita da vó", "grandma's recipe"),
    text: () => tr(
      "Bolo de cenoura\n\n3 cenouras\n4 ovos\n1 xícara de óleo\n2 xícaras de açúcar\n2 xícaras e meia de farinha\n1 colher de fermento\n\nBata tudo no liquidificador menos a farinha. Junte a farinha. Forno médio, 40 minutos.\n\nA cobertura é de chocolate. Quem disser que não precisa de cobertura não come.",
      "Carrot cake\n\n3 carrots\n4 eggs\n1 cup of oil\n2 cups of sugar\n2 and a half cups of flour\n1 spoon of baking powder\n\nBlend everything except the flour. Add the flour. Medium oven, 40 minutes.\n\nThe frosting is chocolate. Whoever says it needs no frosting gets no cake.",
    ),
  },
];
