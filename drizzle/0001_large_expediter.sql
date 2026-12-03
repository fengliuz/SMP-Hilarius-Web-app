CREATE TABLE `courses` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`slug` text NOT NULL,
	`title` text NOT NULL,
	`grade` text,
	`category` text,
	`summary` text,
	`estimated_minutes` integer,
	`is_popular` integer DEFAULT false NOT NULL,
	`is_published` integer DEFAULT true NOT NULL,
	`learning_objectives` text NOT NULL,
	`software_used` text NOT NULL,
	`chapters` text NOT NULL,
	`practice_files` text NOT NULL,
	`quiz_questions` text NOT NULL,
	`created_at` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')) NOT NULL,
	`updated_at` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')) NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `courses_slug_unique` ON `courses` (`slug`);--> statement-breakpoint
CREATE INDEX `courses_published_idx` ON `courses` (`is_published`);