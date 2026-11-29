export type AchievementCategory = 'olympiad' | 'academic' | 'it' | 'creative' | 'sport' | 'movies' | 'games' | 'other'
export type AchievementStatus = 'pending' | 'verified' | 'rejected'
export type ProofType = 'photo' | 'url' | 'none'
export type ClaimAngle = 'king' | 'clown' | 'judge'

export interface Achievement {
  id: string
  userId: string
  category: AchievementCategory
  title: string
  description: string
  year: number
  proofType: ProofType
  proofValue?: string
  status: AchievementStatus
  claimAngle?: ClaimAngle
  rejectionReason?: string
  meta: Record<string, unknown>
  createdAt: string
}

export type CommentSide = 'crown' | 'clown' | 'neutral'

export interface Comment {
  id: string
  achievementId: string
  userId: string
  userName?: string
  userAvatar?: string | null
  body: string
  side: CommentSide
  createdAt: string
  updatedAt?: string
}

export type {
  ChallengeStatus,
  ProposalStatus,
  AwardType,
  ExpertThreshold,
  ChallengeProposal,
  Challenge,
  ChallengeEntry,
  ChallengeAward,
} from './challenge'
