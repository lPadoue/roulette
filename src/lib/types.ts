export type RoomStatus = 'waiting' | 'voting' | 'spinning' | 'finished'

export type VoteType = 'plus_plus' | 'plus' | 'minus'

export interface Room {
  id: string
  code: string
  organizer_id: string
  status: RoomStatus
  winner_id: string | null
  created_at: string
}

export interface Participant {
  id: string
  room_id: string
  user_id: string
  user_name: string
  is_organizer: boolean
  has_voted: boolean
  joined_at: string
}

export interface Choice {
  id: string
  room_id: string
  label: string
  created_at: string
}

export interface Vote {
  id: string
  choice_id: string
  participant_id: string
  vote_type: VoteType
  created_at: string
}

export interface ChoiceWithWeight extends Choice {
  weight: number
  percentage: number
  voteCount: {
    plus_plus: number
    plus: number
    minus: number
  }
}

export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export interface Database {
  public: {
    Tables: {
      rooms: {
        Row: {
          id: string
          code: string
          organizer_id: string
          status: string
          winner_id: string | null
          created_at: string
        }
        Insert: {
          id?: string
          code: string
          organizer_id: string
          status?: string
          winner_id?: string | null
          created_at?: string
        }
        Update: {
          id?: string
          code?: string
          organizer_id?: string
          status?: string
          winner_id?: string | null
          created_at?: string
        }
        Relationships: []
      }
      participants: {
        Row: {
          id: string
          room_id: string
          user_id: string
          user_name: string
          is_organizer: boolean
          has_voted: boolean
          joined_at: string
        }
        Insert: {
          id?: string
          room_id: string
          user_id: string
          user_name: string
          is_organizer?: boolean
          has_voted?: boolean
          joined_at?: string
        }
        Update: {
          id?: string
          room_id?: string
          user_id?: string
          user_name?: string
          is_organizer?: boolean
          has_voted?: boolean
          joined_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "participants_room_id_fkey"
            columns: ["room_id"]
            referencedRelation: "rooms"
            referencedColumns: ["id"]
          }
        ]
      }
      choices: {
        Row: {
          id: string
          room_id: string
          label: string
          created_at: string
        }
        Insert: {
          id?: string
          room_id: string
          label: string
          created_at?: string
        }
        Update: {
          id?: string
          room_id?: string
          label?: string
          created_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "choices_room_id_fkey"
            columns: ["room_id"]
            referencedRelation: "rooms"
            referencedColumns: ["id"]
          }
        ]
      }
      votes: {
        Row: {
          id: string
          choice_id: string
          participant_id: string
          vote_type: string
          created_at: string
        }
        Insert: {
          id?: string
          choice_id: string
          participant_id: string
          vote_type: string
          created_at?: string
        }
        Update: {
          id?: string
          choice_id?: string
          participant_id?: string
          vote_type?: string
          created_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "votes_choice_id_fkey"
            columns: ["choice_id"]
            referencedRelation: "choices"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "votes_participant_id_fkey"
            columns: ["participant_id"]
            referencedRelation: "participants"
            referencedColumns: ["id"]
          }
        ]
      }
    }
    Views: Record<string, never>
    Functions: Record<string, never>
    Enums: Record<string, never>
  }
}
