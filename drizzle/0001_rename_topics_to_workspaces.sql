ALTER TABLE "topics" RENAME TO "workspaces";--> statement-breakpoint
ALTER TABLE "notes" RENAME COLUMN "topicId" TO "workspaceId";--> statement-breakpoint
ALTER TABLE "notes" ADD CONSTRAINT "notes_workspaceId_workspaces_id_fk" FOREIGN KEY ("workspaceId") REFERENCES "public"."workspaces"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "workspaces" ADD CONSTRAINT "workspaces_userId_user_id_fk" FOREIGN KEY ("userId") REFERENCES "public"."user"("id") ON DELETE cascade ON UPDATE no action;