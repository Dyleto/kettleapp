/**
 * Ce que les modèles prêtent aux autres fonctionnalités : « Enregistrer
 * comme modèle » et « Copier vers un modèle… », que le programme d'un
 * client appelle, et ce qu'il faut pour l'inverse — la liste des modèles,
 * l'import de l'un d'eux chez un client, et la boîte qui dit ce qu'il
 * remplace.
 */
export {
  useCopyToTemplate,
  useImportTemplate,
  useSaveAsTemplate,
} from './hooks/useTemplateMutations';
export { useTemplates } from './hooks/useTemplates';
export { ReplaceOutcome } from './components/ReplaceOutcome';
