/* =====================================================================
   Webパッチャーの設定ファイル
   新しい日本語化バージョンを足すときは、基本的にこのファイルだけを直します。

   - bases    : 本家のROM（日本語化なし）。latestOnly の版には最新版だけを当てられる
   - versions : 本家のROMに当てるパッチ（先頭が最新＝既定。fileByBase で本家の版ごとに分ける）
   - updates  : 日本語化済みROMを最新版へ上げる差分パッチ（判別結果 → パッチ）
   - direct   : 本家を通さず直接当てられるROM（日本版ブラック2）
   - probes   : ROMの種類を見分けるための「固定位置の 32 バイト」
                 kinds に並ぶ全種類で、全プローブが一致した種類だけを採用します。
                 新しい版を足したら clode/tools/make_probes.py で作り直してください。
   ===================================================================== */
window.PATCHER_CONFIG = {
	expectedSize: 536870912,      /* 512 MB */
	expectedCode: 'IMWE',         /* 本家 Boundless Black 2 のゲームコード */

	/* 判別結果の種類。base10 = 本家 v1.0.10、base = 本家 v1.0.9（どちらも日本語化なし） */
	kinds: ['base10', 'base', 'v20', 'v29', 'v35', 'v36', 'v40', 'v55', 'v65'],
	latest: 'v65',
	bases: { base10: { name: 'v1.0.10', latestOnly: true }, base: { name: 'v1.0.9' } },

	/* 画面に出す版の呼び方（id → 表示名） */
	names: { v20: 'ver1.1.0', v29: 'ver1.1.1', v35: 'ver1.2.0（修正前）', v36: 'ver1.2.0', v40: 'ver1.2.1', v55: 'ver1.2.2', v65: 'ver1.3.0' },

	versions: [
		{ id: 'v65', label: 'ver1.3.0（最新）', file: 'boundless-black-2-v1.0.10-jp-ver1.3.0.xdelta', out: 'bb2-jp-ver1.3.0.nds',
		  fileByBase: { base: 'boundless-black-2-v1.0.9-jp-ver1.3.0.xdelta' } },
		{ id: 'v55', label: 'ver1.2.2（旧版）', file: 'boundless-black-2-v1.0.9-jp-ver1.2.2.xdelta', out: 'bb2-jp-ver1.2.2.nds' },
		{ id: 'v40', label: 'ver1.2.1（旧版）', file: 'boundless-black-2-v1.0.9-jp-ver1.2.1.xdelta', out: 'bb2-jp-ver1.2.1.nds' },
		{ id: 'v36', label: 'ver1.2.0（旧版）', file: 'boundless-black-2-v1.0.9-jp-ver1.2.0.xdelta', out: 'bb2-jp-ver1.2.0.nds' },
		{ id: 'v29', label: 'ver1.1.1（旧版）', file: 'boundless-black-2-v1.0.9-jp-v29.xdelta', out: 'bb2-jp-v29.nds' },
		{ id: 'v20', label: 'ver1.1.0（旧版）', file: 'boundless-black-2-v1.0.9-jp-v20.xdelta', out: 'bb2-jp-v20.nds' }
	],

	updates: {
		v55: { to: 'v65', file: 'boundless-black-2-jp-ver1.2.2-to-ver1.3.0.xdelta', out: 'bb2-jp-ver1.3.0.nds' },
		v40: { to: 'v65', file: 'boundless-black-2-jp-ver1.2.1-to-ver1.3.0.xdelta', out: 'bb2-jp-ver1.3.0.nds' },
		v36: { to: 'v65', file: 'boundless-black-2-jp-ver1.2.0-to-ver1.3.0.xdelta', out: 'bb2-jp-ver1.3.0.nds' },
		v35: { to: 'v65', file: 'boundless-black-2-jp-ver1.2.0-old-to-ver1.3.0.xdelta', out: 'bb2-jp-ver1.3.0.nds' },
		v29: { to: 'v65', file: 'boundless-black-2-jp-ver1.1.1-to-ver1.3.0.xdelta', out: 'bb2-jp-ver1.3.0.nds' },
		v20: { to: 'v65', file: 'boundless-black-2-jp-ver1.1.0-to-ver1.3.0.xdelta', out: 'bb2-jp-ver1.3.0.nds' }
	},

	/* 本家を通さずに、直接 最新版を作れるROM（ゲームコード → パッチ）
	   probes は固定位置の 32 バイト。全部一致したときだけ当てる（0x13583000 は出回っている不良ダンプと分けるため）。 */
	direct: {
		IREJ: {
			kind: 'b2jp',
			name: '日本版『ポケットモンスター ブラック2』',
			to: 'v65',
			file: 'boundless-black-2-jp-ver1.3.0-from-jp-black2.xdelta',
			out: 'bb2-jp-ver1.3.0.nds',
			sizeText: '約72MB',
			probes: [
				{ offset: 0x0,        hex: '504f4b454d4f4e20423200004952454a303102000c0000000000000003000100' },
				{ offset: 0x8000000,  hex: '222126220000000000fc070000e000e480fe8000212622216aa9050000e400ea' },
				{ offset: 0x13583000, hex: 'c9f4ce8e53594a05aa4f971166ad7ff86f0f261c6b4cfd97a56a4f2b0a5488ba' },
				{ offset: 0x18000000, hex: 'ffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffff' }
			]
		}
	},

	/* 本家以外のROMを選んだときの案内に使うゲームコード */
	knownCodes: {
		IREO: 'US版『ポケットモンスター ブラック2』（無改造）',
		IRDO: 'US版『ポケットモンスター ホワイト2』',
		IRDJ: '日本版『ポケットモンスター ホワイト2』'
	},

	links: {
		officialPatcher: 'https://magickappy.github.io/boundless-black-2/download',
		officialSite: 'https://pokemonboundlessblack2.com/',
		repo: 'https://github.com/gonu-0646/boundless-black-2-jp',
		x: 'https://x.com/gonu_0646'
	},

	/* 測定元：本家 v1.0.9（hack109）／ver1.1.0（jp-v20）／ver1.1.1（jp-v29）／ver1.2.0（v35、修正後の v36）／ver1.2.1（v40）／ver1.2.2（v55）／本家 v1.0.10（base10）／ver1.3.0（v65）の実ROM。
	   1〜5 個目は 4 種類すべてでバイト列が異なる位置（clode/tools/make_probes.py で生成）。
	   6 個目は v29 で最後に変わった下画面の窓枠マップ内で、未公開の v28 を v29 と取り違えないためのもの。
	   7 個目はタイトル画面の画像（a/0/2/6）内で、未公開の v30〜v34 を v35 と取り違えないためのもの。
	   8・9 個目は v35 と v36（ver1.2.0 の差し替え版）を分けるためのもの。
	   v40 は 7 個目（タイトル画面の版の表記）で v36 や未公開の v37〜v39 と分かれる。
	   v55 は 1 個目で、未公開の v41〜v54 とも分かれる（タイトルが ver1.2.2 になった後のビルドとも確認済み）。
	   10 個目はタイトル画面の版の表記で、未公開の v64 を v65 と取り違えないためのもの。
	   2 個目は a/0/0/2 の NARC サイズ欄なので、本家 v1.0.8 など別バージョンのROMはここで弾かれる。 */
	probes: [
		{ offset: 0x3644e0,
			base: '00568b05d4298c0500864f04ac29ab04005a510638698006003af70640c3cd09',
			v20:  '00568b05d4298c0500864f0400788d04005a510620246d06003af70640c3cd09',
			v29:  '00568b05d4298c0500864f0434778d04f0788d04505ba904003af70640c3cd09',
			v35:  '00568b05d4298c0500864f0400318d04f0788d040c39a904003af70640c3cd09',
			v36:  '00568b05d4298c0500864f0400318d04f0788d045059a904003af70640c3cd09',
			v40:  '00568b05d4298c0500864f047c2c8d04f0788d040c58a904003af70640c3cd09',
			v55:  '00568b05d4298c0500864f046c178d04f0788d047065a904003af70640c3cd09',
			base10: '00568b05d4298c0500864f04546eac04005a5106c4698006003af70640c3cd09',
			v65:  '00568b05d4298c0500864f0484ca8d0490ca8d0498b9a904003af70640c3cd09' },
		{ offset: 0x44f8600,
			base: '4e415243feff0001aca35b0010000300425441468c0f0000f001000000000000',
			v20:  '4e415243feff000100f23d0010000300425441468c0f0000f001000000000000',
			v29:  '4e415243feff000134f13d0010000300425441468c0f0000f001000000000000',
			v35:  '4e415243feff000100ab3d0010000300425441468c0f0000f001000000000000',
			v36:  '4e415243feff000100ab3d0010000300425441468c0f0000f001000000000000',
			v40:  '4e415243feff00017ca63d0010000300425441468c0f0000f001000000000000',
			v55:  '4e415243feff00016c913d0010000300425441468c0f0000f001000000000000',
			base10: '4e415243feff000154e85c0010000300425441468c0f0000f001000000000000',
			v65:  '4e415243feff000184443e0010000300425441468c0f0000f001000000000000' },
		{ offset: 0x4504260,
			base: '819d00ef477b59dbbbd9d6cec577d2bdebed8a6c1f67fb3bbbdeabf611b6d2b3',
			v20:  '0100380018080000000000001000000018080000c40100000c000000dc010000',
			v29:  '64e932f849bc00000100380018080000000000001000000018080000c4010000',
			v35:  '64e932f849bc00000100380014080000000000001000000014080000c4010000',
			v36:  '64e932f849bc00000100380014080000000000001000000014080000c4010000',
			v40:  '64e932f849bc00000100380014080000000000001000000014080000c4010000',
			v55:  '5e020000110000008002000010000000a002000012000000c40200000d000000',
			base10: '819d00ef477b59dbbbd9d6cec577d2bdebed8a6c1f67fb3bbbdeabf611b6d2b3',
			v65:  '5e020000110000008002000010000000a002000012000000c40200000d000000' },
		{ offset: 0x4600000,
			base: 'f6089046a23531acad604b047823e11a28d666b015828c11408d246b03583ac1',
			v20:  '9da2cab7429fda045c8ac59b006ebdc231a79a9ac3f5d0502649c5fb413b9dda',
			v29:  '8c1f3ef10dc631829da2cab7429fda045c8ac59b006ebdc231a79a9ac3f5d050',
			v35:  '94b480161f0050b34de79f3d81e53ae3d3566d78ba3ecc456de66e43759aaddb',
			v36:  '94b480161f0050b34de79f3d81e53ae3d3566d78ba3ecc456de66e43759aaddb',
			v40:  '67dd371449a6ef82be5de45efd45599cdd56cc6f89873e8ac3e68783ccabe0eb',
			v55:  '7892d3b25268a48dc4db09795ce9d67bb1cec0c51e9c315481151d1fef5a6df6',
			base10: 'f6089046a23531acad604b047823e11a28d666b015828c11408d246b03583ac1',
			v65:  '7892d3b25268a48dc4db09795ce9d67bb1cec0c51e9c315481151d1fef5a6df6' },
		{ offset: 0x4700000,
			base: '88aca467593e2df1e18a5256ccb3156fad4667c5c0d4b459fccf337cdde2bf15',
			v20:  '040000006a4b000004000000724b0000050000007c4b000006000000884b0000',
			v29:  '04000000084b000004000000104b0000060000001c4b000003000000224b0000',
			v35:  '08000000341700000a000000481700000600000054170000050000005e170000',
			v36:  '08000000341700000a000000481700000600000054170000050000005e170000',
			v40:  '401800000a000000541800000700000062180000070000007018000007000000',
			v55:  '2f5c2b56f707258807f692068e4c64a77d8d87dedc43b3a930fb1a6ef8c76b89',
			base10: '88aca467593e2df1e18a5256ccb3156fad4667c5c0d4b459fccf337cdde2bf15',
			v65:  '2f5c2b56f707258807f692068e4c64a77d8d87dedc43b3a930fb1a6ef8c76b89' },
		{ offset: 0x64722a0,
			base: '0000000000000000000000000000146115611661166116611661166116611565',
			v20:  '0000000000000000000000000000146115611661166116611661166116611565',
			v29:  '0000000000000000000000000000c661c761c861c861c861c861c861c861c765',
			v35:  '0000000000000000000000000000c661c761c861c861c861c861c861c861c765',
			v36:  '0000000000000000000000000000c661c761c861c861c861c861c861c861c765',
			v40:  '0000000000000000000000000000c661c761c861c861c861c861c861c861c765',
			v55:  '0000000000000000000000000000c661c761c861c861c861c861c861c861c765',
			base10: '0000000000000000000000000000146115611661166116611661166116611565',
			v65:  '0000000000000000000000000000c661c761c861c861c861c861c861c861c765' },
		{ offset: 0x10bc31a0,
			base: 'fff0fef110f122f134f146f158f16a617c000100020003000400400501900700',
			v20:  'fff0fef110f122f134f146f158f16a617c000100020003000400400501900700',
			v29:  'fff0fef110f122f134f146f158f16a617c000100020003000400400501900700',
			v35:  'c100f61671cf11c18e5200dd85bbb36da1f5ba006d71ca276df1c6b70e6da1ca',
			v36:  'c100f61671cf11c18e5200dd85bbb36da1f5ba006d71ca276df1c6b70e6da1ca',
			v40:  '6d71ca276df1c6b70e6da1cabe000f2377138f520085b261b8a26191bb00c8f1',
			v55:  '9b118c20bb5b20037cb87511c100f61671cf11c18e5200dd85bbb36da1f5ba00',
			base10: '0000000000000000000000000000000000000000000000000000000000000000',
			v65:  '0000000000000000000000000000000000000000000000000000000000000000' },
		{ offset: 0x48d78e0,
			base: '0621da0b685d0bea3752cd90b585d72e01757fa92f4893423b17febae2d40ea4',
			v20:  'ffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffff',
			v29:  '90ba3e66a98342afaec8983a265a00004e415243feff000160e21b0010000300',
			v35:  '90ba3e66a98342afaec8983a265a00004e415243feff00011cc01b0010000300',
			v36:  '90ba3e66a98342afaec8983a265a00004e415243feff000160e01b0010000300',
			v40:  '90ba3e66a98342afaec8983a265a00004e415243feff00011cdf1b0010000300',
			v55:  '90ba3e66a98342afaec8983a265a00004e415243feff000180ec1b0010000300',
			base10: '3fd0ed821c145f5cba9d91ecca65162ff479343149c7a638d8c6e03551acc263',
			v65:  '135ec24679832eac1319fea0a4b52d1efc45ba99bf781972ade8798a9be121bf' },
		{ offset: 0x4a5d000,
			base: '82190000080000009219000008000000a219000008000000b219000008000000',
			v20:  'ffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffff',
			v29:  '0000000010000000460100002c000000080000003c00000032000000a0000000',
			v35:  'e13939360b02a1a4669664cfd67c000001000a00b00300000000000010000000',
			v36:  'e13939360b02a1a4669664cfd67c000001000a008c0400000000000010000000',
			v40:  'dd56d8430e87b38a34e66e437425acdb982274dbf369effdb25dff5e1445519c',
			v55:  '2791c2769a797d7f1249c0f80d749b14ff17890c02d4c7123f22bba32faeda0d',
			base10: '55115388eb41500c6061ea087c44a7207f06fc302484f3ddc42fce7c60e5b628',
			v65:  '2fde4f453b998879a67ed847ed8ac4e4ee547499a93bb722a2da8b627ca377ad' },
		{ offset: 0x13cc0,
			base: '149517205f385d147076252b161d0088fedd1ebb202c6501d11510281c311ca0',
			v20:  '149517205f385d147076252b161d0088fedd1ebb202c6501d11510281c311ca0',
			v29:  '149517205f385d147076252b161d0088fedd1ebb202c6501d11510281c311ca0',
			v35:  '149517205f385d147076252b161d0088fedd1ebb202c6501d11510281c311ca0',
			v36:  '149517205f385d147076252b161d0088fedd1ebb202c6501d11510281c311ca0',
			v40:  '149517205f385d147076252b161d0088fedd1ebb202c6501d11510281c311ca0',
			v55:  'cc0d00005f385d147076252b161d0088fedd1ebb202c6501d11510281c311ca0',
			base10: '149517205f385d147076252b161d0088fedd1ebb202c6501d11510281c311ca0',
			v65:  'cc0d00005f385d147076252b161d00884e415243feff0001605e000010000300' }
	]
};
