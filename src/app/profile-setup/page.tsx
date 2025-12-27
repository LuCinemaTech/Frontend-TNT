'use client'

import { useState, useEffect, useRef } from 'react'
import { supabase } from '@/lib/supabaseClient'
import { useRouter } from 'next/navigation'
import Image from 'next/image'

export default function ProfileSetupPage() {
  const [username, setUsername] = useState('')
  const [firstName, setFirstName] = useState('')
  const [lastName, setLastName] = useState('')
  const [avatarFile, setAvatarFile] = useState<File | null>(null)
  const [avatarPreview, setAvatarPreview] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [checkingAuth, setCheckingAuth] = useState(true)
  const [userId, setUserId] = useState<string | null>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)
  const router = useRouter()

  // Check if user is authenticated
  useEffect(() => {
    const checkUser = async () => {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) {
        router.push('/login')
      } else {
        setUserId(user.id)
        setCheckingAuth(false)
      }
    }
    checkUser()
  }, [router])

  const handleAvatarChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      // Validate file type
      if (!file.type.startsWith('image/')) {
        setError('Please select an image file')
        return
      }
      // Validate file size (max 2MB)
      if (file.size > 2 * 1024 * 1024) {
        setError('Image must be less than 2MB')
        return
      }
      setAvatarFile(file)
      setAvatarPreview(URL.createObjectURL(file))
      setError('')
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError('')

    if (!userId) {
      setError('User not authenticated')
      setLoading(false)
      return
    }

    // Validate username
    if (username.length < 3) {
      setError('Username must be at least 3 characters')
      setLoading(false)
      return
    }

    // Check if username contains only valid characters
    if (!/^[a-zA-Z0-9_]+$/.test(username)) {
      setError('Username can only contain letters, numbers, and underscores')
      setLoading(false)
      return
    }

    try {
      let avatarUrl = null

      // Upload avatar if provided
      if (avatarFile) {
        const fileExt = avatarFile.name.split('.').pop()
        const fileName = `${userId}-${Date.now()}.${fileExt}`
        const filePath = `avatars/${fileName}`

        const { error: uploadError } = await supabase.storage
          .from('images')
          .upload(filePath, avatarFile)

        if (uploadError) {
          throw new Error('Failed to upload avatar: ' + uploadError.message)
        }

        // Get public URL
        const { data: { publicUrl } } = supabase.storage
          .from('images')
          .getPublicUrl(filePath)

        avatarUrl = publicUrl
      }

      // Check if username is already taken
      const { data: existingUser } = await supabase
        .from('profiles')
        .select('username')
        .eq('username', username.toLowerCase())
        .single()

      if (existingUser) {
        setError('Username is already taken')
        setLoading(false)
        return
      }

      // Create profile in database
      const { error: profileError } = await supabase
        .from('profiles')
        .upsert({
          id: userId,
          username: username.toLowerCase(),
          first_name: firstName,
          last_name: lastName,
          avatar_url: avatarUrl,
          updated_at: new Date().toISOString(),
        })

      if (profileError) {
        throw new Error('Failed to create profile: ' + profileError.message)
      }

      // Redirect to dashboard
      router.push('/dashboard')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred')
      setLoading(false)
    }
  }

  if (checkingAuth) {
    return (
      <div 
        style={{
          minHeight: "100vh",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          backgroundImage: "url(/images/backgrounds/home-bg.png)",
          backgroundSize: "cover",
          backgroundPosition: "center",
        }}
      >
        <div className="text-white text-xl">Loading...</div>
      </div>
    )
  }

  const inputStyle: React.CSSProperties = {
    width: "100%",
    padding: "12px 16px",
    backgroundColor: "rgba(31, 41, 55, 0.8)",
    color: "white",
    borderRadius: "8px",
    border: "1px solid rgba(75, 85, 99, 1)",
    outline: "none",
    fontSize: "14px",
    transition: "border-color 0.2s, box-shadow 0.2s",
  }

  const labelStyle: React.CSSProperties = {
    display: "block",
    fontSize: "14px",
    fontWeight: 500,
    color: "rgba(209, 213, 219, 1)",
    marginBottom: "8px",
  }

  return (
    <div 
      style={{
        minHeight: "100vh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "16px",
        backgroundImage: "url(/images/backgrounds/home-bg.png)",
        backgroundSize: "cover",
        backgroundPosition: "center",
        backgroundRepeat: "no-repeat",
      }}
    >
      <div 
        style={{
          padding: "40px",
          borderRadius: "20px",
          boxShadow: "0 25px 50px -12px rgba(0, 0, 0, 0.7)",
          width: "100%",
          maxWidth: "440px",
          backgroundColor: "rgba(0, 0, 0, 0.85)",
          border: "1px solid rgba(255, 255, 255, 0.1)",
          backdropFilter: "blur(20px)",
        }}
      >
        {/* Header */}
        <div style={{ textAlign: "center", marginBottom: "32px" }}>
          <h1 style={{ 
            fontSize: "28px", 
            fontWeight: "bold", 
            color: "white", 
            marginBottom: "8px",
            background: "linear-gradient(to right, #f59e0b, #fbbf24)",
            WebkitBackgroundClip: "text",
            WebkitTextFillColor: "transparent",
          }}>
            Complete Your Profile
          </h1>
          <p style={{ color: "rgba(156, 163, 175, 1)", fontSize: "14px" }}>
            Tell us a bit about yourself
          </p>
        </div>
        
        <form onSubmit={handleSubmit}>
          {/* Avatar Upload Circle */}
          <div style={{ display: "flex", flexDirection: "column", alignItems: "center", marginBottom: "28px" }}>
            <div 
              style={{
                position: "relative",
                width: "100px",
                height: "100px",
                borderRadius: "50%",
                overflow: "hidden",
                border: "3px solid rgba(75, 85, 99, 1)",
                cursor: "pointer",
                boxShadow: "0 10px 25px rgba(0, 0, 0, 0.3)",
                transition: "border-color 0.3s",
              }}
              onClick={() => fileInputRef.current?.click()}
              onMouseEnter={(e) => e.currentTarget.style.borderColor = "#f59e0b"}
              onMouseLeave={(e) => e.currentTarget.style.borderColor = "rgba(75, 85, 99, 1)"}
            >
              {avatarPreview ? (
                <Image
                  src={avatarPreview}
                  alt="Avatar preview"
                  fill
                  style={{ objectFit: "cover" }}
                />
              ) : (
                <div style={{ 
                  width: "100%", 
                  height: "100%", 
                  backgroundColor: "rgba(31, 41, 55, 1)", 
                  display: "flex", 
                  alignItems: "center", 
                  justifyContent: "center" 
                }}>
                  <svg style={{ width: "40px", height: "40px", color: "rgba(107, 114, 128, 1)" }} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                  </svg>
                </div>
              )}
              {/* Edit Badge */}
              <div style={{
                position: "absolute",
                bottom: "4px",
                right: "4px",
                backgroundColor: "#f59e0b",
                borderRadius: "50%",
                padding: "6px",
                border: "2px solid rgba(0, 0, 0, 0.9)",
              }}>
                <svg style={{ width: "12px", height: "12px", color: "white" }} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                </svg>
              </div>
            </div>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handleAvatarChange}
              style={{ display: "none" }}
            />
            <p style={{ color: "rgba(107, 114, 128, 1)", fontSize: "12px", marginTop: "12px" }}>
              Click to upload profile picture
            </p>
          </div>

          {/* Username */}
          <div style={{ marginBottom: "20px" }}>
            <label style={labelStyle}>Username</label>
            <div style={{ position: "relative" }}>
              <span style={{ 
                position: "absolute", 
                left: "14px", 
                top: "50%", 
                transform: "translateY(-50%)", 
                color: "rgba(107, 114, 128, 1)",
                fontSize: "14px",
              }}>@</span>
              <input
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="your_username"
                style={{ ...inputStyle, paddingLeft: "32px" }}
                required
              />
            </div>
          </div>

          {/* First and Last Name */}
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "16px", marginBottom: "20px" }}>
            <div>
              <label style={labelStyle}>First Name</label>
              <input
                type="text"
                value={firstName}
                onChange={(e) => setFirstName(e.target.value)}
                placeholder="John"
                style={inputStyle}
                required
              />
            </div>
            <div>
              <label style={labelStyle}>Last Name</label>
              <input
                type="text"
                value={lastName}
                onChange={(e) => setLastName(e.target.value)}
                placeholder="Doe"
                style={inputStyle}
                required
              />
            </div>
          </div>
          
          {error && (
            <div style={{ 
              padding: "12px", 
              borderRadius: "8px", 
              backgroundColor: "rgba(127, 29, 29, 0.5)", 
              border: "1px solid rgba(185, 28, 28, 1)",
              marginBottom: "20px",
            }}>
              <p style={{ color: "rgba(248, 113, 113, 1)", fontSize: "14px", margin: 0 }}>{error}</p>
            </div>
          )}
          
          <button
            type="submit"
            disabled={loading}
            style={{
              width: "100%",
              padding: "14px 24px",
              backgroundColor: loading ? "rgba(217, 119, 6, 0.5)" : "#d97706",
              color: "white",
              borderRadius: "10px",
              fontWeight: 600,
              fontSize: "15px",
              border: "none",
              cursor: loading ? "not-allowed" : "pointer",
              transition: "all 0.2s",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: "10px",
              boxShadow: "0 4px 14px rgba(217, 119, 6, 0.4)",
            }}
            onMouseEnter={(e) => { if (!loading) e.currentTarget.style.backgroundColor = "#f59e0b" }}
            onMouseLeave={(e) => { if (!loading) e.currentTarget.style.backgroundColor = "#d97706" }}
          >
            {loading ? (
              <>
                <svg style={{ width: "20px", height: "20px", animation: "spin 1s linear infinite" }} viewBox="0 0 24 24">
                  <circle style={{ opacity: 0.25 }} cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                  <path style={{ opacity: 0.75 }} fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                </svg>
                <span>Saving Profile...</span>
              </>
            ) : (
              <>
                <span>Go to Dashboard</span>
                <svg style={{ width: "18px", height: "18px" }} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
                </svg>
              </>
            )}
          </button>
        </form>

        {/* Decorative bottom text */}
        <p style={{ 
          textAlign: "center", 
          marginTop: "24px", 
          fontSize: "12px", 
          color: "rgba(75, 85, 99, 1)" 
        }}>
          You can update your profile later in settings
        </p>
      </div>
    </div>
  )
}
