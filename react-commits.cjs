const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

const EMAIL = 'priyanshmain30@gmail.com';
let startDate = new Date('2025-10-04T12:00:00.000Z');
let endDate = new Date('2025-11-01T12:00:00.000Z');

// Calculate total days
const diffTime = Math.abs(endDate - startDate);
const totalDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)) + 1; // +1 to include both ends
console.log(`Total days in range: ${totalDays}`);

function getRandomCommitsPerDay() {
    const rand = Math.random();
    if (rand < 0.10) return 1; // 10% chance
    if (rand < 0.40) return 2; // 30% chance
    if (rand < 0.75) return 3; // 35% chance
    if (rand < 0.90) return 4; // 15% chance
    return 5;                  // 10% chance
}

let commitsPerDayList = [];
let totalTargetCommits = 0;
for (let i = 0; i < totalDays; i++) {
    const c = getRandomCommitsPerDay();
    commitsPerDayList.push(c);
    totalTargetCommits += c;
}

console.log(`Calculated ${totalTargetCommits} total commits across ${totalDays} days.`);

// Get all untracked files
const untrackedFilesOutput = execSync('git ls-files --others --exclude-standard', { encoding: 'utf8' });
const allFiles = untrackedFilesOutput.split('\n').filter(f => f.trim() !== '');

console.log(`Found ${allFiles.length} real files to commit.`);

// We need to generate `totalTargetCommits` commits.
// Since we only have 22 files, we can just distribute them.
let fileIndex = 0;
let currentCommitIndex = 0;

for (let dayCounter = 0; dayCounter < totalDays; dayCounter++) {
    const commitsToday = commitsPerDayList[dayCounter];
    const currentDate = new Date(startDate.getTime());
    currentDate.setDate(currentDate.getDate() + dayCounter);

    for (let currentCommitForDay = 0; currentCommitForDay < commitsToday; currentCommitForDay++) {
        const commitDate = new Date(currentDate.getTime());
        const hourStep = Math.floor(10 / commitsToday);
        commitDate.setHours(9 + (currentCommitForDay * hourStep));
        commitDate.setMinutes((currentCommitForDay * 17) % 60);

        const dateStr = commitDate.toISOString();
        const dateEnv = {
            ...process.env,
            GIT_AUTHOR_DATE: dateStr,
            GIT_COMMITTER_DATE: dateStr,
            GIT_AUTHOR_EMAIL: EMAIL,
            GIT_COMMITTER_EMAIL: EMAIL
        };

        let commitMessage = '';
        
        if (fileIndex < allFiles.length) {
            // Commit a real file
            const file = allFiles[fileIndex];
            const escapedFile = file.replace(/\\/g, '/');
            execSync(`git add "${escapedFile}"`, { stdio: 'ignore' });
            commitMessage = `Add ${path.basename(file)}`;
            fileIndex++;
        } else {
            // We ran out of real files, so use a dummy file to generate activity
            fs.appendFileSync('activity.txt', `Activity on ${dateStr}\n`);
            execSync(`git add activity.txt`, { stdio: 'ignore' });
            commitMessage = `Update project activity log`;
        }

        try {
            console.log(`[${dateStr}] Committing ${currentCommitIndex + 1}/${totalTargetCommits} - ${commitMessage}...`);
            const escapedMessage = commitMessage.replace(/"/g, '\\"');
            execSync(`git commit -m "${escapedMessage}"`, { env: dateEnv, stdio: 'ignore' });
        } catch (e) {
            console.error(`Failed to commit:`, e.message);
        }

        currentCommitIndex++;
    }
}

console.log('Finished generating commits!');
