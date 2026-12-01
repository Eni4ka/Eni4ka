import type { Situation } from '../domain/types';

export const SITUATIONS: Situation[] = [
  { id: 'tantrums', emoji: '🌋', title: 'Истерики и вспышки гнева', description: 'Крики, слёзы, падает на пол, «не хочу!»' },
  { id: 'siblings', emoji: '🤼', title: 'Ссоры между детьми', description: 'Делят игрушки, место, внимание, «он первый начал»' },
  { id: 'listening', emoji: '👂', title: 'Не слушается с первого раза', description: 'Приходится повторять десять раз и срываться на крик' },
  { id: 'morning', emoji: '⏰', title: 'Утренние сборы', description: 'Каждое утро — гонка, опоздания и нервы' },
  { id: 'bedtime', emoji: '🌙', title: 'Укладывание спать', description: 'Долго не засыпает, встаёт, просит воды' },
  { id: 'screens', emoji: '📱', title: 'Гаджеты и мультики', description: 'Скандал каждый раз, когда нужно выключить' },
  { id: 'homework', emoji: '📚', title: 'Уроки', description: 'Не садится, отвлекается, всё через слёзы' },
  { id: 'chores', emoji: '🧺', title: 'Уборка и обязанности', description: 'Игрушки везде, помогать не хочет' },
  { id: 'aggression', emoji: '✋', title: 'Дерётся и кусается', description: 'Бьёт других детей, братьев и сестёр, родителей' },
  { id: 'shyness', emoji: '🐢', title: 'Страх нового и застенчивость', description: 'Прячется за маму, не идёт в новые места' },
];

export function getSituation(id: string): Situation | undefined {
  return SITUATIONS.find((s) => s.id === id);
}
