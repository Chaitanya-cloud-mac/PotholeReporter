CREATE TABLE `potholes` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`latitude` text NOT NULL,
	`longitude` text NOT NULL,
	`severity` enum('low','medium','high') NOT NULL,
	`description` text,
	`photoUrl` varchar(2048),
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `potholes_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
ALTER TABLE `potholes` ADD CONSTRAINT `potholes_userId_users_id_fk` FOREIGN KEY (`userId`) REFERENCES `users`(`id`) ON DELETE cascade ON UPDATE no action;