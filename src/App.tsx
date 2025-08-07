import { Spreadsheet } from '@/components/spreadsheet'
import { AllCommunityModule, ModuleRegistry } from 'ag-grid-community'
import './App.css'

ModuleRegistry.registerModules([AllCommunityModule])

export function App() {
  return (
    <>
      <Spreadsheet />
    </>
  )
}
