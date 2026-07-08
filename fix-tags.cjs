const fs = require('fs');

let file = fs.readFileSync('src/pages/Dashboard.tsx', 'utf-8');

const replacements = [
  // Profile card closing div
  ['          </div>\n\n          <BentoCardWrapper className="cb-card cb-accordion">', '          </BentoCardWrapper>\n\n          <BentoCardWrapper className="cb-card cb-accordion">'],
  // Accordion card closing div
  ['          </div>\n        </aside>', '          </BentoCardWrapper>\n        </aside>'],
  // Study week card closing div
  ['            </div>\n\n            <BentoCardWrapper className="cb-card cb-timer-card">', '            </BentoCardWrapper>\n\n            <BentoCardWrapper className="cb-card cb-timer-card">'],
  // Timer card closing div
  ['            </div>\n          </div>\n\n          <BentoCardWrapper className="cb-card cb-ai-quick">', '            </BentoCardWrapper>\n          </div>\n\n          <BentoCardWrapper className="cb-card cb-ai-quick">'],
  // AI quick card closing div
  ['          </div>\n\n          <BentoCardWrapper className="cb-card cb-week-cal">', '          </BentoCardWrapper>\n\n          <BentoCardWrapper className="cb-card cb-week-cal">'],
  // Week cal card closing div
  ['          </div>\n        </section>', '          </BentoCardWrapper>\n        </section>'],
  // Upcoming card closing div
  ['            </div>\n\n            <BentoCardWrapper className="cb-card cb-assignments-dark">', '            </BentoCardWrapper>\n\n            <BentoCardWrapper className="cb-card cb-assignments-dark">'],
  // Assignments card closing div
  ['            </div>\n\n            <BentoCardWrapper className="cb-card cb-deadlines">', '            </BentoCardWrapper>\n\n            <BentoCardWrapper className="cb-card cb-deadlines">'],
  // Deadlines card closing div
  ['            </div>\n\n            <BentoCardWrapper className="cb-card cb-stat-inline">', '            </BentoCardWrapper>\n\n            <BentoCardWrapper className="cb-card cb-stat-inline">'],
  // Stat inline card closing div
  ['          </div>\n        </aside>', '          </BentoCardWrapper>\n        </aside>']
];

for (const [target, repl] of replacements) {
  file = file.replace(target, repl);
}

fs.writeFileSync('src/pages/Dashboard.tsx', file);
console.log('Fixed closing tags');
