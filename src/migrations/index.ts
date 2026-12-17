import * as migration_20261213_165445_foundation from './20261213_165445_foundation';
import * as migration_20261216_000151_journal_entries from './20261216_000151_journal_entries';

export const migrations = [
  {
    up: migration_20261213_165445_foundation.up,
    down: migration_20261213_165445_foundation.down,
    name: '20261213_165445_foundation',
  },
  {
    up: migration_20261216_000151_journal_entries.up,
    down: migration_20261216_000151_journal_entries.down,
    name: '20261216_000151_journal_entries'
  },
];
