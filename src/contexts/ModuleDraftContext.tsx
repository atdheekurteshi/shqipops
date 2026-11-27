import {createContext,useContext} from 'react';
import {createModuleDraftVault} from '../services/moduleDrafts';
export const ModuleDraftContext=createContext<ReturnType<typeof createModuleDraftVault>|null>(null);
export const useModuleDraftVault=()=>useContext(ModuleDraftContext);
