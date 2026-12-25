import { terminateOwnedProcessTree } from "../runtime/ownedProcessCleanup.js";

export const closeManagedBrowserProcess = terminateOwnedProcessTree;
