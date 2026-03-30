#!/usr/bin/env node
import { Command } from 'commander';
import fs from 'fs';
import path from 'path';
import { scrape } from './scraper';

// chalk v5 is ESM-only — use a dynamic import wrapper
async function getChalk() {
  return (await import('chalk')).default;
}

const program = new Command();

program
  .name('figma-gen')
  .description('Generate branded POS Figma prototypes from a Shopify store URL')
  .version('1.0.0');

program
  .command('scrape <url>')
  .description('Scrape brand data from a Shopify store and output brand-config.json')
  .option('-o, --output <path>', 'Output file path', 'brand-config.json')
  .action(async (url: string, options: { output: string }) => {
    const chalk = await getChalk();

    console.log(chalk.bold.blue(`\n🔍 Scraping ${url}\n`));

    try {
      const config = await scrape(url);

      const outputPath = path.resolve(options.output);
      fs.writeFileSync(outputPath, JSON.stringify(config, null, 2));

      console.log(chalk.bold.green(`\n✓ Brand config saved → ${outputPath}\n`));
      console.log(chalk.gray('─'.repeat(50)));
      console.log(chalk.white(`  Brand:      ${config.brand.name}`));
      console.log(chalk.white(`  Primary:    ${config.colors.primary}`));
      console.log(chalk.white(`  Logo:       ${config.logo.url}`));
      console.log(chalk.white(`  Product:    ${config.product.name} ₹${config.product.price}`));
      console.log(chalk.white(`  Categories: ${config.categories.join(', ')}`));
      console.log(chalk.gray('─'.repeat(50)));
      console.log(chalk.yellow('\n→ Next: Open Figma → run POS Brand Generator plugin → paste the JSON\n'));
    } catch (err) {
      const chalk2 = await getChalk();
      console.error(chalk2.bold.red('\n✗ Error:'), err instanceof Error ? err.message : String(err));
      process.exit(1);
    }
  });

program.parse();
