import fs from 'fs';
import path from 'path';

const filePath = path.join(process.cwd(), 'testData', 'dynamicText.json');

function storeDynamicParagraph() {
  const dynamicParagraph = `
looking for software engineer over 7 years of experience, skills required are java,springboot. The salary will 12 to 16 LPA.it is a remote job.
Execution Time: ${new Date().toLocaleString()}
Reference ID: ${Math.floor(Math.random() * 10000)}
This content changes every execution.
  `;

  const jsonData = {
    paragraph: dynamicParagraph.trim()
  };

  fs.writeFileSync(filePath, JSON.stringify(jsonData, null, 2));
}
storeDynamicParagraph();