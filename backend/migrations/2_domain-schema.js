/** @type {import('node-pg-migrate').ColumnDefinitions | undefined} */
export const shorthands = undefined

/** @param {import('node-pg-migrate').MigrationBuilder} pgm */
export const up = (pgm) => {
  pgm.addColumns('users', {
    google_subject: {
      type: 'text',
      unique: true,
    },
    email: {
      type: 'text',
      unique: true,
    },
    account_status: {
      type: 'text',
      notNull: true,
      default: 'active',
    },
    created_at: {
      type: 'timestamptz',
      notNull: true,
      default: pgm.func('CURRENT_TIMESTAMP'),
    },
    updated_at: {
      type: 'timestamptz',
      notNull: true,
      default: pgm.func('CURRENT_TIMESTAMP'),
    },
  })

  pgm.addConstraint('users', 'users_account_status_check', {
    check: "account_status IN ('active', 'banned', 'removed')",
  })

  pgm.createTable('google_calendar_connections', {
    id: {
      type: 'serial',
      primaryKey: true,
    },
    volunteer_id: {
      type: 'integer',
      notNull: true,
      unique: true,
      references: 'users',
      onDelete: 'CASCADE',
    },
    google_account_email: {
      type: 'text',
      notNull: true,
    },
    calendar_id: {
      type: 'text',
      notNull: true,
      unique: true,
    },
    calendar_name: {
      type: 'text',
      notNull: true,
    },
    encrypted_refresh_token: {
      type: 'text',
      notNull: true,
    },
    connection_status: {
      type: 'text',
      notNull: true,
      default: 'connected',
    },
    last_synced_at: {
      type: 'timestamptz',
    },
    created_at: {
      type: 'timestamptz',
      notNull: true,
      default: pgm.func('CURRENT_TIMESTAMP'),
    },
    updated_at: {
      type: 'timestamptz',
      notNull: true,
      default: pgm.func('CURRENT_TIMESTAMP'),
    },
  })

  pgm.addConstraint(
    'google_calendar_connections',
    'google_calendar_connections_status_check',
    {
      check:
        "connection_status IN ('connected', 'reauthorization_required')",
    },
  )

  pgm.createTable('slots', {
    id: {
      type: 'serial',
      primaryKey: true,
    },
    calendar_connection_id: {
      type: 'integer',
      notNull: true,
      references: 'google_calendar_connections',
      onDelete: 'CASCADE',
    },
    google_event_id: {
      type: 'text',
      notNull: true,
    },
    starts_at: {
      type: 'timestamptz',
      notNull: true,
    },
    ends_at: {
      type: 'timestamptz',
      notNull: true,
    },
    status: {
      type: 'text',
      notNull: true,
      default: 'available',
    },
    last_synced_at: {
      type: 'timestamptz',
      notNull: true,
      default: pgm.func('CURRENT_TIMESTAMP'),
    },
    created_at: {
      type: 'timestamptz',
      notNull: true,
      default: pgm.func('CURRENT_TIMESTAMP'),
    },
    updated_at: {
      type: 'timestamptz',
      notNull: true,
      default: pgm.func('CURRENT_TIMESTAMP'),
    },
  })

  pgm.addConstraint('slots', 'slots_status_check', {
    check: "status IN ('available', 'pending', 'booked', 'cancelled')",
  })

  pgm.addConstraint('slots', 'slots_duration_check', {
    check: "ends_at = starts_at + INTERVAL '1 hour'",
  })

  pgm.createIndex(
    'slots',
    ['calendar_connection_id', 'google_event_id'],
    {
      name: 'slots_calendar_event_unique',
      unique: true,
    },
  )

  pgm.createTable('bookings', {
    id: {
      type: 'serial',
      primaryKey: true,
    },
    slot_id: {
      type: 'integer',
      notNull: true,
      references: 'slots',
      onDelete: 'CASCADE',
    },
    trainee_id: {
      type: 'integer',
      notNull: true,
      references: 'users',
      onDelete: 'CASCADE',
    },
    agenda: {
      type: 'varchar(500)',
      notNull: true,
    },
    status: {
      type: 'text',
      notNull: true,
      default: 'pending',
    },
    google_meet_url: {
      type: 'text',
    },
    created_at: {
      type: 'timestamptz',
      notNull: true,
      default: pgm.func('CURRENT_TIMESTAMP'),
    },
    updated_at: {
      type: 'timestamptz',
      notNull: true,
      default: pgm.func('CURRENT_TIMESTAMP'),
    },
  })

  pgm.addConstraint('bookings', 'bookings_status_check', {
    check: "status IN ('pending', 'confirmed', 'declined', 'cancelled')",
  })

  pgm.addConstraint('bookings', 'bookings_agenda_length_check', {
    check: 'char_length(agenda) BETWEEN 2 AND 500',
  })

  pgm.addConstraint('bookings', 'bookings_confirmed_meet_check', {
    check: "status != 'confirmed' OR google_meet_url IS NOT NULL",
  })

  pgm.createIndex('bookings', 'slot_id', {
    name: 'bookings_one_active_per_slot',
    unique: true,
    where: "status IN ('pending', 'confirmed')",
  })

  pgm.createIndex('bookings', 'trainee_id')
}

/** @param {import('node-pg-migrate').MigrationBuilder} pgm */
export const down = (pgm) => {
  pgm.dropTable('bookings')
  pgm.dropTable('slots')
  pgm.dropTable('google_calendar_connections')

  pgm.dropConstraint('users', 'users_account_status_check')

  pgm.dropColumns('users', [
    'google_subject',
    'email',
    'account_status',
    'created_at',
    'updated_at',
  ])
}