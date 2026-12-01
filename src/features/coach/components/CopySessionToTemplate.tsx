import {
  Box,
  Dialog,
  HStack,
  Portal,
  Spinner,
  Text,
  VStack,
} from '@chakra-ui/react';
import { useState } from 'react';
import { useNavigate } from 'react-router';
import { LuCopy, LuPlus } from 'react-icons/lu';
import { toaster } from '@/shared/components/ui/toasterInstance';
import { COACH_ROUTES } from '@/shared/config/routes';
import { useBackDismiss } from '@/shared/hooks/useBackDismiss';
import { useCopyToTemplate, useTemplates } from '@/features/template';
import { hitArea } from '@/kit';
import { elide } from '@/domain/text/elision';

/** Le plafond d'un modèle, celui de l'API : trente séances, comme un
 * programme, puisqu'il en devient un à l'import. */
const TEMPLATE_SESSION_MAX = 30;

interface CopySessionToTemplateProps {
  clientId: string;
  sessionId: string;
  /** Le numéro affiché de la séance — « Séance 3 ». */
  sessionOrder: number;
  /** « Le programme de Sarah ne bouge pas » ; sans prénom, « du client ». */
  clientFirstName?: string;
  /** « Nouveau modèle… » : la feuille qui demande son nom. */
  onNew: () => void;
  onClose: () => void;
}

/**
 * Poser une séance d'un client à la fin d'un modèle : un existant, ou un
 * nouveau.
 *
 * Le menu d'une séance disait « Enregistrer comme modèle », et n'en savait
 * créer qu'un neuf, d'une seule séance. Deux retours du terrain : le
 * libellé laissait croire qu'on enregistrait la séance, pas qu'on
 * fabriquait un modèle ; et l'on n'arrivait pas à « copier une séance dans
 * le modèle » qu'on était en train de construire. Le programme entier
 * s'enregistre maintenant au pied du rail ; ici, c'est une séance qu'on
 * copie, et le libellé le dit.
 *
 * « Nouveau modèle… » en tête : c'est le seul choix possible au premier
 * modèle, et il ne doit pas changer de place quand la liste s'allonge.
 *
 * Un modèle plein — trente séances — reste dans la liste, grisé, avec la
 * raison : absent, le coach le chercherait.
 */
export const CopySessionToTemplate = ({
  clientId,
  sessionId,
  sessionOrder,
  clientFirstName,
  onNew,
  onClose,
}: CopySessionToTemplateProps) => {
  const navigate = useNavigate();
  const { data: templates = [], isLoading } = useTemplates();
  const copy = useCopyToTemplate();
  const [pendingId, setPendingId] = useState<string | null>(null);

  useBackDismiss(true, onClose);

  const copyTo = (templateId: string) => {
    if (copy.isPending) return;
    setPendingId(templateId);
    copy.mutate(
      { templateId, clientId, sessionIds: [sessionId] },
      {
        onSuccess: (template) => {
          onClose();
          toaster.create({
            type: 'success',
            title: `Séance copiée dans « ${template.name} »`,
            description: 'Elle est posée à la fin du modèle.',
            action: {
              label: 'Voir le modèle',
              onClick: () =>
                navigate(
                  COACH_ROUTES.templateSession(
                    template._id,
                    template.sessions.length
                  )
                ),
            },
          });
        },
        onSettled: () => setPendingId(null),
      }
    );
  };

  return (
    <Dialog.Root
      open
      onOpenChange={(e) => !e.open && onClose()}
      placement="center"
      scrollBehavior="inside"
    >
      <Portal>
        <Dialog.Backdrop />
        <Dialog.Positioner>
          <Dialog.Content
            bg="bg.canvas"
            borderColor="whiteAlpha.100"
            borderWidth="1px"
            maxW="sm"
          >
            <Dialog.Header>
              <VStack align="start" gap={1}>
                <Dialog.Title>
                  Copier la séance {sessionOrder} vers&nbsp;:
                </Dialog.Title>
                <Text fontSize="sm" color="fg.muted" fontWeight="normal">
                  Elle sera posée à la fin du modèle. Le programme{' '}
                  {clientFirstName ? elide('de', clientFirstName) : 'du client'}{' '}
                  ne bouge pas.
                </Text>
              </VStack>
            </Dialog.Header>

            <Dialog.Body pb={5}>
              <VStack align="stretch" gap={0}>
                <Row
                  label="Nouveau modèle…"
                  icon={<LuPlus size={14} />}
                  tone="primary"
                  locked={copy.isPending}
                  onClick={onNew}
                />
                {isLoading ? (
                  <HStack justify="center" py={6}>
                    <Spinner size="sm" color="app.primary" />
                  </HStack>
                ) : (
                  templates.map((template) => {
                    const full = template.sessionCount >= TEMPLATE_SESSION_MAX;
                    return (
                      <Row
                        key={template._id}
                        label={template.name}
                        detail={
                          full
                            ? 'plein, trente séances'
                            : `${template.sessionCount} séance${template.sessionCount > 1 ? 's' : ''}`
                        }
                        icon={<LuCopy size={14} />}
                        busy={pendingId === template._id}
                        locked={copy.isPending || full}
                        onClick={() => copyTo(template._id)}
                        data-template-target={template._id}
                      />
                    );
                  })
                )}
              </VStack>
            </Dialog.Body>
          </Dialog.Content>
        </Dialog.Positioner>
      </Portal>
    </Dialog.Root>
  );
};

/**
 * Une ligne de la liste. Verrouillée pendant une copie en vol : deux clics
 * rapides poseraient deux séances.
 */
const Row = ({
  label,
  detail,
  icon,
  tone,
  busy = false,
  locked,
  onClick,
  ...rest
}: {
  label: string;
  detail?: string;
  icon: React.ReactNode;
  tone?: 'primary';
  busy?: boolean;
  locked: boolean;
  onClick: () => void;
  'data-template-target'?: string;
}) => (
  <Box
    as="button"
    textAlign="left"
    minH="52px"
    px={2}
    borderRadius="md"
    aria-disabled={locked || undefined}
    opacity={locked && !busy ? 0.5 : 1}
    cursor={locked ? 'default' : 'pointer'}
    _hover={locked ? undefined : { bg: 'whiteAlpha.100' }}
    css={hitArea(44)}
    onClick={() => {
      if (!locked) onClick();
    }}
    {...rest}
  >
    <HStack gap={3}>
      <VStack align="start" gap={0} flex={1} minW={0}>
        <Text
          fontSize="sm"
          fontWeight={tone === 'primary' ? 'bold' : undefined}
          color={tone === 'primary' ? 'app.primary.fg' : undefined}
          lineClamp={1}
        >
          {label}
        </Text>
        {detail && (
          <Text fontSize="xs" color="fg.muted">
            {detail}
          </Text>
        )}
      </VStack>
      {busy ? (
        <Spinner size="xs" color="app.primary" />
      ) : (
        <Box
          color={tone === 'primary' ? 'app.primary.fg' : 'fg.muted'}
          flexShrink={0}
        >
          {icon}
        </Box>
      )}
    </HStack>
  </Box>
);
