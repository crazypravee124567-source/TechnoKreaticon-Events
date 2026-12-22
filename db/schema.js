import { sqliteTable, text, uniqueIndex, integer, index } from 'drizzle-orm/sqlite-core'

export const registrations = sqliteTable('registrations', {
  id: text('id').primaryKey(),
  event: text('event').notNull(),
  registrationType: text('registration_type').notNull().default('individual'),
  name: text('name').notNull(),
  email: text('email').notNull(),
  mobile: text('mobile'),
  college: text('college'),
  department: text('department'),
  yearOfStudy: text('year_of_study'),
  skills: text('skills'),
  projectIdea: text('project_idea'),
  teamName: text('team_name'),
  teamSize: integer('team_size'),
  membersJson: text('members_json'),
  createdAt: integer('created_at').notNull(),
}, table => [uniqueIndex('registration_once').on(table.event, table.email)])

export const inquiries = sqliteTable('inquiries', {
  id: text('id').primaryKey(),
  name: text('name').notNull(),
  email: text('email').notNull(),
  kind: text('kind').notNull(),
  message: text('message').notNull(),
  createdAt: integer('created_at').notNull(),
}, table => [index('inquiry_time').on(table.email, table.createdAt)])
