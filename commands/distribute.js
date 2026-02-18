const {
	SlashCommandBuilder,
	EmbedBuilder,
	ActionRowBuilder,
	ButtonBuilder,
	ButtonStyle,
} = require('discord.js');

const builder = new SlashCommandBuilder()
	.setName('분배')
	.setDescription('레이드 분배 생성')
	.addStringOption(o =>
		o.setName('아이템')
			.setDescription('아이템명')
			.setRequired(true),
	);

// ⭐ 참여자 옵션 자동 생성 (1~10)
for (let i = 1; i <= 10; i++) {
	builder.addUserOption(o =>
		o.setName(`참여자${i}`)
			.setDescription(`참여자${i}`)
			.setRequired(i === 1),
	);
}

module.exports = {
	data: builder,

	async execute(interaction) {

		const item =
			interaction.options.getString('아이템');

		const members = [];

		// ⭐ 참여자 자동 수집
		for (let i = 1; i <= 10; i++) {
			const user =
				interaction.options.getUser(`참여자${i}`);

			if (user) {
				const member =
					await interaction.guild.members.fetch(user.id);
				members.push(member);
			}
		}

		// 체크 텍스트 생성
		const checkText =
			members.map(m => `<@${m.id}> ❌`).join('\n');

		const embed = new EmbedBuilder()
			.setTitle(`💰 ${item}`)
			.addFields(
				{ name: '참여자 체크', value: checkText },
				{ name: '가격', value: '미입력' },
				{ name: '1인당 가격', value: '-' },
			);

		// =========================
		// 버튼 자동 생성 (5개씩 row)
		// =========================
		// 메시지 보내기 전에 임시 reply
		const { resource } = await interaction.reply({
			embeds: [embed],
			withResponse: true,
		});

		const message = resource.message;
		const messageId = message.id;

		const rows = [];
		let row = new ActionRowBuilder();

		members.forEach((m, i) => {

			row.addComponents(
				new ButtonBuilder()
					.setCustomId(
						`check_${messageId}_${interaction.user.id}_${m.id}`,
					)
					.setLabel(m.displayName)
					.setStyle(ButtonStyle.Secondary),
			);

			if ((i + 1) % 5 === 0 || i === members.length - 1) {
				rows.push(row);
				row = new ActionRowBuilder();
			}
		});

		// 가격 버튼
		rows.push(
			new ActionRowBuilder().addComponents(
				new ButtonBuilder()
					.setCustomId(
						`open_price_${messageId}_${interaction.user.id}`,
					)
					.setLabel('💰 가격 입력')
					.setStyle(ButtonStyle.Primary),
			),
		);

		// 메시지 업데이트
		await interaction.editReply({
			components: rows,
		});
	},
};