ALTER TABLE `registrations` ADD `registration_type` text DEFAULT 'individual' NOT NULL;--> statement-breakpoint
ALTER TABLE `registrations` ADD `mobile` text;--> statement-breakpoint
ALTER TABLE `registrations` ADD `college` text;--> statement-breakpoint
ALTER TABLE `registrations` ADD `department` text;--> statement-breakpoint
ALTER TABLE `registrations` ADD `year_of_study` text;--> statement-breakpoint
ALTER TABLE `registrations` ADD `skills` text;--> statement-breakpoint
ALTER TABLE `registrations` ADD `project_idea` text;--> statement-breakpoint
ALTER TABLE `registrations` ADD `team_name` text;--> statement-breakpoint
ALTER TABLE `registrations` ADD `team_size` integer;--> statement-breakpoint
ALTER TABLE `registrations` ADD `members_json` text;