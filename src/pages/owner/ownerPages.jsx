import OwnerSecurityPage from './OwnerSecurityPage'
import AssetsPage, { AssetDetailsPage, AssetWizardPage } from './AssetsPage'
import VaultsPage, { VaultDetailsPage } from './VaultsPage'
import BeneficiariesPage from './BeneficiariesPage'
import ExecutorAssignmentPage from './ExecutorAssignmentPage'
import ProofOfLifePage from './ProofOfLifePage'
import { OwnerActivityPage, OwnerHandoversPage, OwnerHandoverDetailsPage, OwnerNotificationsDependencyPage, OwnerPlansAuditPage } from './OwnerSupportingPages'

export const ownerPages = {
  assets: <AssetsPage />, beneficiaries: <BeneficiariesPage />, executor: <ExecutorAssignmentPage />,
  'proof-of-life': <ProofOfLifePage />, handovers: <OwnerHandoversPage />, security: <OwnerSecurityPage />,
  'activity-log': <OwnerActivityPage />, notifications: <OwnerNotificationsDependencyPage />,
  plans: <OwnerPlansAuditPage />,
}
export const ownerExtraRoutes = [
  { path: 'assets/vaults', element: <VaultsPage /> },
  { path: 'assets/vaults/:vaultId', element: <VaultDetailsPage /> },
  { path: 'assets/vaults/:vaultId/assets/new', element: <AssetWizardPage /> },
  { path: 'assets/vaults/:vaultId/assets/:assetId', element: <AssetDetailsPage /> },
  { path: 'handovers/:caseId', element: <OwnerHandoverDetailsPage /> },
]
