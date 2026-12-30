-- AlterTable
ALTER TABLE "Skill" ADD COLUMN     "coverId" TEXT,
ADD COLUMN     "demoUrl" TEXT,
ADD COLUMN     "examples" JSONB NOT NULL DEFAULT '[]',
ADD COLUMN     "requirements" TEXT[] DEFAULT ARRAY[]::TEXT[],
ADD COLUMN     "videoUrl" TEXT;

-- AlterTable
ALTER TABLE "Subscriber" ADD COLUMN     "name" TEXT;

-- CreateTable
CREATE TABLE "SkillImage" (
    "id" TEXT NOT NULL,
    "skillId" TEXT NOT NULL,
    "mediaId" TEXT NOT NULL,
    "order" INTEGER NOT NULL DEFAULT 0,

    CONSTRAINT "SkillImage_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "SkillImage_skillId_mediaId_key" ON "SkillImage"("skillId", "mediaId");

-- AddForeignKey
ALTER TABLE "Skill" ADD CONSTRAINT "Skill_coverId_fkey" FOREIGN KEY ("coverId") REFERENCES "Media"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SkillImage" ADD CONSTRAINT "SkillImage_skillId_fkey" FOREIGN KEY ("skillId") REFERENCES "Skill"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SkillImage" ADD CONSTRAINT "SkillImage_mediaId_fkey" FOREIGN KEY ("mediaId") REFERENCES "Media"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

