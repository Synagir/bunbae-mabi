const {
	Events,
	EmbedBuilder,
	ModalBuilder,
	TextInputBuilder,
	TextInputStyle,
	ActionRowBuilder,
} = require('discord.js');

module.exports = {
	name: Events.InteractionCreate,
	async execute(interaction) {

		if (interaction.isButton()) {

			if (interaction.customId.startsWith('open_price_')) {

				const parts =
		interaction.customId.split('_');

				const messageId = parts[2];
				const distributorId = parts[3];

				if (interaction.user.id !== distributorId) {
					return interaction.reply({
						content: '분배자만 가격 입력 가능',
						ephemeral: true,
					});
				}

				const modal = new ModalBuilder()
					.setCustomId(`price_modal_${messageId}_${distributorId}`)
					.setTitle('가격 입력');

				const input = new TextInputBuilder()
					.setCustomId('price_input')
					.setLabel('가격 입력')
					.setStyle(TextInputStyle.Short)
					.setRequired(true);

				const row =
		new ActionRowBuilder().addComponents(input);

				modal.addComponents(row);

				return interaction.showModal(modal);
			}

			// ==========================
			// 👥 체크 버튼
			// ==========================
			if (interaction.customId.startsWith('check_')) {

				const parts =
		interaction.customId.split('_');

				const distributorId = parts[2];
				const userId = parts[3];

				if (interaction.user.id !== distributorId) {
					return interaction.reply({
						content: '분배자만 체크 가능',
						ephemeral: true,
					});
				}

				const embed = interaction.message.embeds[0];
				const newEmbed = EmbedBuilder.from(embed);

				const field = embed.fields[0];
				const lines = field.value.split('\n');

				const updated = lines.map(line => {
					if (line.includes(userId)) {
						return line.includes('❌')
							? line.replace('❌', '✅')
							: line.replace('✅', '❌');
					}
					return line;
				});

				newEmbed.spliceFields(0, 1, {
					name: field.name,
					value: updated.join('\n'),
				});

				return interaction.update({
					embeds: [newEmbed],
				});
			}
		}
		// ==============================
		// 모달 제출
		// ==============================
		if (interaction.isModalSubmit()) {

			if (interaction.customId.startsWith('price_modal_')) {

				const parts =
			interaction.customId.split('_');

				const messageId = parts[2];
				const distributorId = parts[3];

				if (interaction.user.id !== distributorId) {
					return interaction.reply({
						content: '분배자만 수정 가능',
						ephemeral: true,
					});
				}

				const message =
			await interaction.channel.messages.fetch(messageId);

				const embed = message.embeds[0];

				const price =
			parseInt(interaction.fields.getTextInputValue('price_input'));

				if (isNaN(price)) {
					return interaction.reply({
						content: '숫자만 입력하세요.',
						ephemeral: true,
					});
				}

				const count =
			embed.fields[0].value.split('\n').length;

				const each =
			Math.floor(price / count);

				const newEmbed =
			EmbedBuilder.from(embed);

				newEmbed.spliceFields(1, 2,
					{ name: '가격', value: `${price.toLocaleString()} 골드` },
					{ name: '1인당 가격', value: `${each.toLocaleString()} 골드` },
				);

				await message.edit({
					embeds: [newEmbed],
				});

				return interaction.reply({
					content: '가격 수정 완료',
					ephemeral: true,
				});
			}
		}

		// ==============================
		// Slash Command 처리
		// ==============================
		if (!interaction.isChatInputCommand()) return;

		const command =
			interaction.client.commands.get(interaction.commandName);

		if (!command) return;

		try {
			await command.execute(interaction);
		}
		catch (err) {
			console.error(err);
		}
	},
};