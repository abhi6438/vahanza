import { useAuth } from '../lib/auth'
import SetupDriver from './SetupDriver'
import SetupMechanic from './SetupMechanic'
import SetupOwner from './SetupOwner'

export default function Setup() {
  const { profile } = useAuth()
  if (profile?.role === 'mechanic') return <SetupMechanic />
  return profile?.role === 'driver' ? <SetupDriver /> : <SetupOwner />
}
