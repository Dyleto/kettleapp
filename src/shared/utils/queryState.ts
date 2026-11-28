import axios from 'axios';
import type { UseQueryResult } from '@tanstack/react-query';

/**
 * Une requête qui n'a rien à montrer et qui n'est pas en train de chercher.
 *
 * `isError` ne suffit pas, et c'est le piège. Quand l'appareil passe hors
 * connexion, React Query met la requête en pause au lieu de la faire
 * échouer : elle n'est ni en erreur ni en chargement, elle n'a simplement
 * pas de donnée. Un écran qui ne regardait que `isLoading` et `isError`
 * tombait alors sur son état vide — « Pas encore de programme » pour un
 * client sans réseau.
 *
 * À l'inverse, une relecture qui échoue alors qu'on a déjà une donnée n'est
 * pas une indisponibilité : `isError` est vrai, mais il y a toujours quelque
 * chose à afficher, et l'effacer pour montrer une panne serait une
 * régression. C'est donc l'absence de donnée qui décide, pas l'erreur.
 */
export const isUnavailable = (
  query: Pick<UseQueryResult, 'data' | 'isLoading'>
): boolean => query.data === undefined && !query.isLoading;

/** Le code que le serveur a renvoyé, quand il a répondu quelque chose. Une
 * coupure de réseau n'en porte aucun : c'est ce qui la distingue d'un refus. */
const statusOf = (error: unknown): number | undefined =>
  axios.isAxiosError(error) ? error.response?.status : undefined;

/**
 * La phrase du serveur, quand il en a donné une.
 *
 * Pour les refus que seul le serveur sait dire : le coach qui ouvre son
 * propre lien d'invitation reçoit un 409 qui explique quoi faire, et
 * l'écran ne disait que « Réessaie », ce qui ne servait à rien.
 */
export const serverMessage = (error: unknown): string | undefined => {
  if (!axios.isAxiosError(error)) return undefined;
  const message = (error.response?.data as { message?: unknown } | undefined)
    ?.message;
  return typeof message === 'string' && message !== '' ? message : undefined;
};

/**
 * Le serveur a répondu, et il a dit que la chose n'existe pas.
 *
 * Ce n'est pas une panne : proposer « Réessayer » devant un client supprimé
 * ou un lien périmé promet un résultat qui ne viendra jamais.
 */
export const isNotFound = (error: unknown): boolean => statusOf(error) === 404;

/**
 * Le serveur refuse parce que la chose existe déjà — un 409.
 *
 * Lu par son statut et non par son message : une phrase du serveur peut
 * changer sans que rien ne casse, et l'écran a la sienne.
 */
export const isConflict = (error: unknown): boolean => statusOf(error) === 409;

/**
 * Le serveur a répondu non — 400 à 499.
 *
 * Redemander ne changera pas sa réponse. React Query retentait pourtant
 * trois fois, en doublant l'attente : mesuré, une adresse de client inconnue
 * tournait sept secondes avant de dire quoi que ce soit.
 */
export const isRefusal = (error: unknown): boolean => {
  const status = statusOf(error);
  return status !== undefined && status >= 400 && status < 500;
};

/**
 * Le serveur a répondu non, et le redemander plus tard ne changera rien : la
 * demande est mal formée, ou ce qu'elle vise n'existe plus.
 *
 * Plus étroit que `isRefusal`. Un bilan qui attendait le réseau s'effaçait
 * sur n'importe quel 4xx : un 429 — dix clients revenus ensemble sur le
 * Wi-Fi d'une salle, une seule adresse —, un 401 de session expirée, un
 * 408. Des refus du moment, qu'un nouvel essai lève : le client perdait son
 * effort et son mot pour rien (revue de develop).
 */
export const isFinalRefusal = (error: unknown): boolean => {
  const status = statusOf(error);
  return status !== undefined && [400, 404, 409, 410, 422].includes(status);
};

/**
 * La requête n'a reçu aucune réponse : une coupure, pas un serveur.
 *
 * C'est la seule panne qu'un retour du réseau réparera. Un serveur qui
 * répond 500 a répondu : dire « pas de réseau » serait faux, et mettre
 * l'envoi en attente du réseau, l'y laisser — le réseau ne reviendra pas,
 * il n'est pas parti.
 */
export const isNetworkCut = (error: unknown): boolean =>
  axios.isAxiosError(error) && !error.response;

/**
 * Une écriture se retente seulement quand elle n'a reçu aucune réponse.
 *
 * Toutes les écritures repartaient deux fois, quoi que le serveur ait dit.
 * Un 409 ou un 400 revenaient trois fois avant d'être montrés ; surtout, un
 * 500 rendu après l'écriture la refaisait : la copie d'une séance vers un
 * modèle, qui répondait 500 après avoir écrit, en posait trois (retour de
 * terrain : « une erreur 500, et ça m'en crée quand même » ; revue de
 * develop). Un serveur qui a répondu a reçu la demande ; seule une coupure
 * laisse croire qu'elle n'est pas arrivée.
 */
export const retryWrite = (failureCount: number, error: unknown): boolean =>
  isNetworkCut(error) && failureCount < 2;
