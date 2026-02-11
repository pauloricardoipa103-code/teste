<div align="center">
<img width="1200" height="475" alt="GHBanner" src="https://github.com/user-attachments/assets/0aa67016-6eaf-458a-adb2-6e31a0763ed6" />
</div>

# Run and deploy your AI Studio app

Este projeto contém tudo que você precisa para executar e publicar seu aplicativo.

View your app in AI Studio: https://ai.studio/apps/drive/1k-92laoFaVKXC3Twl64e7Yqu232X13A1

## 🚀 Deploy no GitHub Pages

O aplicativo está configurado para deploy automático no GitHub Pages. Siga os passos abaixo:

### 1. Configure o GitHub Pages

1. Acesse seu repositório no GitHub
2. Vá em **Settings** → **Pages**
3. Em **Source**, selecione **GitHub Actions**

### 2. Adicione a API Key como Secret

1. No seu repositório, vá em **Settings** → **Secrets and variables** → **Actions**
2. Clique em **New repository secret**
3. Nome: `GEMINI_API_KEY`
4. Valor: Sua chave da API do Gemini
5. Clique em **Add secret**

### 3. Faça o Deploy

Basta fazer push para a branch `main` ou `master`:

```bash
git add .
git commit -m "Configure deployment"
git push origin main
```

O deploy será feito automaticamente e seu app estará disponível em:
**https://pauloricardoipa103-code.github.io/app-equatorial/**

> Nota: para o GitHub Pages, o build usa `BASE_PATH=/app-equatorial/` via GitHub Actions.

## 💻 Run Locally

**Prerequisites:** Node.js

1. Install dependencies:
   ```bash
   npm install
   ```

2. Set the `GEMINI_API_KEY` in [.env.local](.env.local) to your Gemini API key

3. Run the app:
   ```bash
   npm run dev
   ```

## 🌐 Outras Opções de Deploy

### Vercel (Recomendado)

Opção A (mais simples): via painel

1. Acesse https://vercel.com/new
2. Importe o repositório do GitHub `pauloricardoipa103-code/app-equatorial`
3. Framework preset: **Vite**
4. Build Command: `npm run build`
5. Output Directory: `dist`
6. Em **Environment Variables**, adicione `GEMINI_API_KEY`
7. Clique em **Deploy**

Opção B: via CLI

1. Execute: `npx vercel`
2. Quando pedir, configure a variável de ambiente `GEMINI_API_KEY`
3. Para produção: `npx vercel --prod`

### Netlify

1. Instale o Netlify CLI: `npm i -g netlify-cli`
2. Execute: `netlify deploy`
3. Adicione a variável de ambiente `GEMINI_API_KEY` no painel do Netlify
