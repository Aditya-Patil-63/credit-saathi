import fs from 'node:fs'
import path from 'node:path'
import { DatabaseSync } from 'node:sqlite'
import type { ProfilePaise, ProfilePayload } from './validation.ts'

export interface StoredProfile extends ProfilePayload {
  updatedAt: string
}

interface ProfileRow {
  credit_card_limit_paise: number
  outstanding_card_balance_paise: number
  cash_after_essentials_paise: number
  unpaid_emi_due_paise: number
  updated_at: string
}

const DEFAULT_DB_PATH = path.resolve(process.cwd(), 'data', 'credit-saathi.db')

export function createProfileDatabase(
  dbPath: string = process.env.DATABASE_PATH ?? DEFAULT_DB_PATH,
) {
  fs.mkdirSync(path.dirname(dbPath), { recursive: true })

  const db = new DatabaseSync(dbPath)
  db.exec('PRAGMA journal_mode = WAL;')
  db.exec('PRAGMA busy_timeout = 5000;')
  db.exec(`
    CREATE TABLE IF NOT EXISTS user_profile (
      id INTEGER PRIMARY KEY CHECK (id = 1),
      credit_card_limit_paise INTEGER NOT NULL CHECK (credit_card_limit_paise > 0),
      outstanding_card_balance_paise INTEGER NOT NULL CHECK (outstanding_card_balance_paise >= 0),
      cash_after_essentials_paise INTEGER NOT NULL CHECK (cash_after_essentials_paise >= 0),
      unpaid_emi_due_paise INTEGER NOT NULL CHECK (unpaid_emi_due_paise >= 0),
      updated_at TEXT NOT NULL
    )
  `)

  const selectStmt = db.prepare(`
    SELECT
      credit_card_limit_paise,
      outstanding_card_balance_paise,
      cash_after_essentials_paise,
      unpaid_emi_due_paise,
      updated_at
    FROM user_profile
    WHERE id = ?
  `)

  const upsertStmt = db.prepare(`
    INSERT INTO user_profile (
      id,
      credit_card_limit_paise,
      outstanding_card_balance_paise,
      cash_after_essentials_paise,
      unpaid_emi_due_paise,
      updated_at
    ) VALUES (?, ?, ?, ?, ?, ?)
    ON CONFLICT(id) DO UPDATE SET
      credit_card_limit_paise = excluded.credit_card_limit_paise,
      outstanding_card_balance_paise = excluded.outstanding_card_balance_paise,
      cash_after_essentials_paise = excluded.cash_after_essentials_paise,
      unpaid_emi_due_paise = excluded.unpaid_emi_due_paise,
      updated_at = excluded.updated_at
  `)

  const deleteStmt = db.prepare(`DELETE FROM user_profile WHERE id = ?`)

  function rowToProfile(row: ProfileRow): StoredProfile {
    return {
      creditCardLimit: row.credit_card_limit_paise / 100,
      outstandingCardBalance: row.outstanding_card_balance_paise / 100,
      cashAfterEssentials: row.cash_after_essentials_paise / 100,
      unpaidEmiDue: row.unpaid_emi_due_paise / 100,
      updatedAt: row.updated_at,
    }
  }

  return {
    getProfile(): StoredProfile | null {
      const row = selectStmt.get(1) as unknown as ProfileRow | undefined
      return row ? rowToProfile(row) : null
    },

    saveProfile(data: ProfilePaise): StoredProfile {
      const updatedAt = new Date().toISOString()
      upsertStmt.run(
        1,
        data.creditCardLimitPaise,
        data.outstandingCardBalancePaise,
        data.cashAfterEssentialsPaise,
        data.unpaidEmiDuePaise,
        updatedAt,
      )
      return {
        creditCardLimit: data.creditCardLimitPaise / 100,
        outstandingCardBalance: data.outstandingCardBalancePaise / 100,
        cashAfterEssentials: data.cashAfterEssentialsPaise / 100,
        unpaidEmiDue: data.unpaidEmiDuePaise / 100,
        updatedAt,
      }
    },

    deleteProfile(): boolean {
      const result = deleteStmt.run(1)
      return Number(result.changes) > 0
    },

    close(): void {
      db.close()
    },
  }
}
