import { useEffect } from 'react'
import { useSearchParams } from 'react-router-dom'
import { useSocialStore } from '../store/socialStore'
import type { SocialPlatform } from '../types/social'

export function useIntegrations() {
  const {
    accounts,
    accountsLoading,
    accountsError,
    loadAccounts,
    disconnect,
    openOAuth,
    isConnected,
    getAccount,
  } = useSocialStore()

  const [searchParams, setSearchParams] = useSearchParams()

  const oauthConnected = searchParams.get('connected') as SocialPlatform | null
  const oauthError = searchParams.get('error')
  const oauthUsername = searchParams.get('username')

  useEffect(() => {
    loadAccounts()
  }, [loadAccounts])

  useEffect(() => {
    if (oauthConnected || oauthError) {
      const timer = setTimeout(() => {
        setSearchParams({})
        if (oauthConnected) loadAccounts()
      }, 4000)
      return () => clearTimeout(timer)
    }
  }, [oauthConnected, oauthError, setSearchParams, loadAccounts])

  function handleConnect(platform: SocialPlatform) {
    openOAuth(platform).catch(() => {})
  }

  function handleDisconnect(id: string) {
    disconnect(id).catch(() => {})
  }

  return {
    accounts,
    loading: accountsLoading,
    error: accountsError,
    isConnected,
    getAccount,
    handleConnect,
    handleDisconnect,
    oauthConnected,
    oauthError,
    oauthUsername,
  }
}
