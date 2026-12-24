import { ORIGINAL } from "./mode";

/** O número da lista é o que vai para o banco: só acrescente no fim. */
const PICTURES: [string, string, string][] = [
  ["duck", "Pato", "Duck"], ["frog", "Sapo", "Frog"], ["cat", "Gato", "Cat"], ["fish", "Peixe", "Fish"], ["chess", "Xadrez", "Chess"],
  ["airplane", "Avião", "Airplane"], ["butterfly", "Borboleta", "Butterfly"], ["snowflake", "Floco", "Snowflake"], ["drip", "Gota", "Drip"], ["pinkflower", "Flor", "Flower"],
];
const ANIMALS: [string, string, string][] = [
  ["duck", "Pato", "Duck"], ["frog", "Sapo", "Frog"], ["cat", "Gato", "Cat"], ["fish", "Peixe", "Fish"], ["dog", "Cachorro", "Dog"], ["owl", "Coruja", "Owl"],
  ["octopus", "Polvo", "Octopus"], ["bee", "Abelha", "Bee"], ["panda", "Panda", "Panda"], ["fox", "Raposa", "Fox"], ["penguin", "Pinguim", "Penguin"], ["turtle", "Tartaruga", "Turtle"],
];

export const AVATARS = ORIGINAL ? PICTURES : ANIMALS;
