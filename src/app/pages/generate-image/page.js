"use client";

import Image from 'next/image';
import { useState } from 'react';

function escapeFilename(value) {
	return value
		.toLowerCase()
		.replace(/[^a-z0-9]+/g, '-')
		.replace(/^-+|-+$/g, '')
		.slice(0, 50) || 'generated-image';
}

function base64ToBlob(base64, mimeType) {
	const binary = atob(base64);
	const bytes = new Uint8Array(binary.length);

	for (let index = 0; index < binary.length; index += 1) {
		bytes[index] = binary.charCodeAt(index);
	}

	return new Blob([bytes], { type: mimeType });
}

function base64ToDataUrl(base64, mimeType) {
	return `data:${mimeType};base64,${base64}`;
}

function downloadBase64Image(base64, mimeType, filename) {
	const blob = base64ToBlob(base64, mimeType);
	const downloadUrl = URL.createObjectURL(blob);
	const anchor = document.createElement('a');
	anchor.href = downloadUrl;
	anchor.download = `${filename}.png`;
	document.body.appendChild(anchor);
	anchor.click();
	anchor.remove();
	URL.revokeObjectURL(downloadUrl);
}

export default function GenerateImagePage() {
	const [prompt, setPrompt] = useState('');
	const [loading, setLoading] = useState(false);
	const [errorMsg, setErrorMsg] = useState('');
	const [result, setResult] = useState(null);

	const previewSrc = result?.imageBase64
		? base64ToDataUrl(result.imageBase64, result.mimeType || 'image/png')
		: null;

	const handleSubmit = async (event) => {
		event.preventDefault();

		const cleanPrompt = prompt.trim();
		if (!cleanPrompt) {
			setErrorMsg('Masukkan deskripsi gambar terlebih dahulu.');
			return;
		}

		setLoading(true);
		setErrorMsg('');
		setResult(null);

		try {
			const response = await fetch('/api/generate-image', {
				method: 'POST',
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify({ prompt: cleanPrompt }),
			});

			const data = await response.json();

			if (!response.ok) {
				throw new Error(data.error || 'Terjadi kesalahan saat generate image.');
			}

			setResult(data.result);
		} catch (error) {
			console.error('Error generate-image:', error);
			setErrorMsg(error.message);
		} finally {
			setLoading(false);
		}
	};

	const handleDownload = async () => {
		if (!result?.imageBase64) return;

		try {
			downloadBase64Image(result.imageBase64, result.mimeType || 'image/png', escapeFilename(result.title || 'generated-image'));
		} catch (error) {
			setErrorMsg(error.message);
		}
	};

	return (
		<div className="relative min-h-screen overflow-hidden bg-slate-950 text-white">
			<div className="absolute inset-0 bg-[radial-gradient(circle_at_top_left,rgba(56,189,248,0.18),transparent_30%),radial-gradient(circle_at_top_right,rgba(168,85,247,0.2),transparent_28%),linear-gradient(135deg,#020617_0%,#0f172a_55%,#111827_100%)]" />
			<div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.06)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.06)_1px,transparent_1px)] bg-size-[48px_48px] opacity-35" />

			<div className="relative mx-auto flex min-h-screen max-w-7xl items-center px-4 py-12 sm:px-6 lg:px-8">
				<div className="grid w-full gap-8 lg:grid-cols-[1.1fr_0.9fr]">
					<section className="rounded-3xl border border-white/10 bg-white/6 p-6 shadow-2xl shadow-cyan-950/30 backdrop-blur-xl sm:p-8">
						<div className="mb-8 space-y-4">
							<span className="inline-flex rounded-full border border-cyan-400/30 bg-cyan-400/10 px-4 py-1 text-xs font-semibold uppercase tracking-[0.28em] text-cyan-200">
								Generate Image
							</span>
							<div>
								<h1 className="text-3xl font-black tracking-tight text-white sm:text-5xl">
									Ubah deskripsi menjadi gambar statis.
								</h1>
								<p className="mt-3 max-w-2xl text-sm leading-6 text-slate-300 sm:text-base">
									Masukkan deskripsi visual, lalu model akan menyusunnya menjadi brief gambar dan merender hasil preview yang bisa diunduh.
								</p>
							</div>
						</div>

						<form onSubmit={handleSubmit} className="space-y-5">
							<div>
								<label htmlFor="image-prompt" className="mb-2 block text-sm font-semibold text-slate-200">
									Deskripsi gambar
								</label>
								<textarea
									id="image-prompt"
									value={prompt}
									onChange={(event) => setPrompt(event.target.value)}
									rows={8}
									placeholder="Contoh: seekor kucing astronot duduk di atas bulan, gaya cinematic, warna biru dan ungu, detail tinggi"
									className="w-full rounded-2xl border border-white/10 bg-slate-950/70 px-4 py-4 text-sm text-white outline-none transition placeholder:text-slate-500 focus:border-cyan-400 focus:ring-2 focus:ring-cyan-400/25"
								/>
							</div>

							<div className="rounded-2xl border border-amber-400/20 bg-amber-400/10 p-4 text-sm text-amber-100">
								Model ini hanya menerima permintaan untuk gambar statis. Permintaan video, animasi, GIF bergerak, audio, atau media lain akan ditolak.
							</div>

							<button
								type="submit"
								disabled={loading}
								className={`inline-flex w-full items-center justify-center rounded-2xl px-5 py-4 text-sm font-bold transition ${
									loading
										? 'cursor-not-allowed bg-cyan-500/50 text-white/70'
										: 'bg-cyan-400 text-slate-950 hover:bg-cyan-300'
								}`}
							>
								{loading ? 'Membuat gambar...' : 'Generate Image'}
							</button>
						</form>

						{errorMsg && (
							<div className="mt-6 rounded-2xl border border-rose-400/20 bg-rose-400/10 p-4 text-sm text-rose-100">
								{errorMsg}
							</div>
						)}

						{result && (
							<div className="mt-6 space-y-4 rounded-3xl border border-white/10 bg-slate-900/60 p-5">
								<div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-4">
									<div>
										<p className="text-xs font-semibold uppercase tracking-[0.24em] text-cyan-200">Hasil</p>
										<h2 className="mt-1 text-2xl font-bold text-white">{result.title}</h2>
									</div>
									<span className="rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs font-medium text-slate-300">
										{result.style}
									</span>
								</div>

								<p className="text-sm leading-6 text-slate-300">{result.caption}</p>

								<div className="grid gap-3 sm:grid-cols-2">
									<div className="rounded-2xl border border-white/10 bg-white/5 p-4">
										<p className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-400">Subject</p>
										<p className="mt-2 text-sm text-slate-100">{result.subject}</p>
									</div>
									<div className="rounded-2xl border border-white/10 bg-white/5 p-4">
										<p className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-400">Composition</p>
										<p className="mt-2 text-sm text-slate-100">{result.composition}</p>
									</div>
								</div>

								<div className="flex flex-col gap-3 sm:flex-row">
									<button
										type="button"
										onClick={handleDownload}
										className="inline-flex flex-1 items-center justify-center rounded-2xl bg-white px-4 py-3 text-sm font-bold text-slate-950 transition hover:bg-slate-100"
									>
										Download PNG
									</button>
								</div>
							</div>
						)}
					</section>

					<section className="flex min-h-155 flex-col rounded-3xl border border-white/10 bg-white/6 p-4 shadow-2xl shadow-slate-950/30 backdrop-blur-xl sm:p-5">
						<div className="mb-4 flex items-center justify-between px-1">
							<div>
								<p className="text-xs font-semibold uppercase tracking-[0.24em] text-slate-400">Preview</p>
								<h2 className="text-lg font-bold text-white">Gambar hasil generate</h2>
							</div>
							{result && (
								<span className="rounded-full border border-cyan-400/20 bg-cyan-400/10 px-3 py-1 text-xs font-medium text-cyan-100">
									Siap diunduh
								</span>
							)}
						</div>

						<div className="flex flex-1 items-center justify-center overflow-hidden rounded-3xl border border-dashed border-white/15 bg-slate-950/60 p-3">
							{previewSrc ? (
								<Image
									src={previewSrc}
									alt={result?.title || 'Preview generated image'}
									width={1024}
									height={1024}
									unoptimized
									className="h-full w-full rounded-2xl object-contain"
								/>
							) : (
								<div className="max-w-md text-center text-slate-400">
									<div className="mx-auto mb-4 flex h-20 w-20 items-center justify-center rounded-3xl border border-white/10 bg-white/5 text-3xl text-cyan-300">
										✦
									</div>
									<p className="text-lg font-semibold text-slate-200">Preview akan muncul di sini</p>
									<p className="mt-2 text-sm leading-6 text-slate-400">
										Tulis deskripsi gambar, klik generate, lalu hasilnya tampil sebagai preview yang bisa diunduh.
									</p>
								</div>
							)}
						</div>
					</section>
				</div>
			</div>
		</div>
	);
}
