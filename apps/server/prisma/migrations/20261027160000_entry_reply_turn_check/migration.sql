-- AddConstraint
ALTER TABLE "EntryReply" ADD CONSTRAINT "EntryReply_turn_check" CHECK ("turn" BETWEEN 1 AND 2);
