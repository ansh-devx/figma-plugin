#!/usr/bin/env node
"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const commander_1 = require("commander");
const fs_1 = __importDefault(require("fs"));
const path_1 = __importDefault(require("path"));
const scraper_1 = require("./scraper");
// chalk v5 is ESM-only — use a dynamic import wrapper
async function getChalk() {
    return (await Promise.resolve().then(() => __importStar(require('chalk')))).default;
}
const program = new commander_1.Command();
program
    .name('figma-gen')
    .description('Generate branded POS Figma prototypes from a Shopify store URL')
    .version('1.0.0');
program
    .command('scrape <url>')
    .description('Scrape brand data from a Shopify store and output brand-config.json')
    .option('-o, --output <path>', 'Output file path', 'brand-config.json')
    .action(async (url, options) => {
    const chalk = await getChalk();
    console.log(chalk.bold.blue(`\n🔍 Scraping ${url}\n`));
    try {
        const config = await (0, scraper_1.scrape)(url);
        const outputPath = path_1.default.resolve(options.output);
        fs_1.default.writeFileSync(outputPath, JSON.stringify(config, null, 2));
        console.log(chalk.bold.green(`\n✓ Brand config saved → ${outputPath}\n`));
        console.log(chalk.gray('─'.repeat(50)));
        console.log(chalk.white(`  Brand:      ${config.brand.name}`));
        console.log(chalk.white(`  Primary:    ${config.colors.primary}`));
        console.log(chalk.white(`  Logo:       ${config.logo.url}`));
        console.log(chalk.white(`  Product:    ${config.product.name} ₹${config.product.price}`));
        console.log(chalk.white(`  Categories: ${config.categories.join(', ')}`));
        console.log(chalk.gray('─'.repeat(50)));
        console.log(chalk.yellow('\n→ Next: Open Figma → run POS Brand Generator plugin → paste the JSON\n'));
    }
    catch (err) {
        const chalk2 = await getChalk();
        console.error(chalk2.bold.red('\n✗ Error:'), err instanceof Error ? err.message : String(err));
        process.exit(1);
    }
});
program.parse();
