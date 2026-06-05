CREATE TABLE `market_history` (
	`id` int AUTO_INCREMENT NOT NULL,
	`symbol` varchar(16) NOT NULL,
	`yahooTicker` varchar(24) NOT NULL,
	`intervalRange` varchar(8) NOT NULL,
	`tradeDate` varchar(10) NOT NULL,
	`open` decimal(14,4),
	`high` decimal(14,4),
	`low` decimal(14,4),
	`close` decimal(14,4) NOT NULL,
	`volume` bigint,
	`fetchedAt` timestamp NOT NULL,
	CONSTRAINT `market_history_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `market_quotes` (
	`id` int AUTO_INCREMENT NOT NULL,
	`symbol` varchar(16) NOT NULL,
	`yahooTicker` varchar(24) NOT NULL,
	`price` decimal(14,4) NOT NULL,
	`open` decimal(14,4),
	`high` decimal(14,4),
	`low` decimal(14,4),
	`previousClose` decimal(14,4),
	`changePct` decimal(8,4),
	`volume` bigint,
	`marketCap` bigint,
	`fetchedAt` timestamp NOT NULL,
	CONSTRAINT `market_quotes_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE INDEX `history_lookup_idx` ON `market_history` (`yahooTicker`,`intervalRange`,`fetchedAt`);--> statement-breakpoint
CREATE INDEX `history_fetch_idx` ON `market_history` (`yahooTicker`,`intervalRange`,`tradeDate`);--> statement-breakpoint
CREATE INDEX `yahooTicker_fetchedAt_idx` ON `market_quotes` (`yahooTicker`,`fetchedAt`);