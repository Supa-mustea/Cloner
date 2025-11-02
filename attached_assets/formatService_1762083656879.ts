import * as prettier from 'prettier/standalone';
import * as prettierPluginHtml from 'prettier/plugins/html';
import * as prettierPluginBabel from 'prettier/plugins/babel';
import * as prettierPluginEstree from 'prettier/plugins/estree';
import * as prettierPluginPostcss from 'prettier/plugins/postcss';

// This is a workaround because the module system may not resolve the plugins correctly otherwise.
const plugins = {
    html: prettierPluginHtml,
    babel: prettierPluginBabel,
    estree: prettierPluginEstree,
    css: prettierPluginPostcss,
};

function getParser(filename: string): { name: string, plugin: any } | null {
    const extension = filename.split('.').pop()?.toLowerCase();
    switch (extension) {
        case 'html':
            return { name: 'html', plugin: plugins.html };
        case 'js':
        case 'jsx':
        case 'ts':
        case 'tsx':
        case 'json':
            return { name: 'babel', plugin: plugins.babel };
        case 'css':
        case 'scss':
        case 'less':
            return { name: 'css', plugin: plugins.css };
        default:
            return null;
    }
}

export async function formatCode(code: string, filename: string): Promise<string> {
    const parserInfo = getParser(filename);
    
    if (!parserInfo) {
        // If we don't know how to format this file type, return the original code
        return code;
    }

    try {
        const formattedCode = await prettier.format(code, {
            parser: parserInfo.name,
            plugins: [parserInfo.plugin, plugins.estree], // estree is needed by babel
            // Prettier options
            printWidth: 80,
            tabWidth: 2,
            useTabs: false,
            semi: true,
            singleQuote: true,
            trailingComma: 'es5',
            bracketSpacing: true,
            arrowParens: 'always',
        });
        return formattedCode;
    } catch (error) {
        console.error(`Error formatting file "${filename}":`, error);
        // On error, return the original code to avoid breaking the user's work
        return code;
    }
}
