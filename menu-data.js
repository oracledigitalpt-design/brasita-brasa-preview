const BRASITA_MENU = (() => {
  const B = 'Hambúrgueres artesanais';
  const P = 'Entradas e parrilla';
  const D = 'Sobremesas';
  const W = 'Bebidas';
  const X = 'Personaliza o teu hambúrguer';
  const menu = [
    ['La Clásica', 'O blend da casa de acém e costela, com a acidez dos pickles e da cebola roxa.', 'Acém e costela (180 g), Gouda, pickles, cebola roxa, rúcula, mostarda e mel, molho BBQ.', 1350, 'clasica', B, 'Blend da casa', 'Grelhado a lenha.'],
    ['La Parrillera', 'Bacon e cebola doce na grelha, com maionese de chimichurri.', 'Acém e costela (180 g), Gouda, cebola doce grelhada, bacon grelhado e maionese de chimichurri.', 1450, 'parrillera', B, 'Bacon e chimichurri', 'Grelhado a lenha.'],
    ['El Pastor', 'Borrego com alho assado, Gouda e rúcula.', 'Borrego (180 g), queijo Gouda, rúcula e maionese de alho assado.', 1500, 'pastor', B, 'Seleção de borrego', 'Grelhado a lenha.'],
    ['La Huerta Parrillera', 'A opção vegan da carta, com cebola caramelizada e chimichurri.', 'Beyond Burger®, cheddar vegan, rúcula, cebola caramelizada, molho BBQ e chimichurri.', 1350, 'huerta', B, 'Opção vegan', 'Opção vegan na ementa.'],
    ['Choripán Clássico', 'Chouriço grelhado entre pão tostado, com chimichurri da casa.', 'Chouriço, pão tostado, chimichurri e vinagrete.', 400, 'choripan', P, 'Direto da parrilla', 'Chouriço grelhado na brasa.'],
    ['Batatas Parrilleras', 'Batatas estaladiças com parmesão e orégãos.', 'Batatas fritas, queijo parmesão ralado, orégãos e sal parrillero.', 350, 'batatas', P, 'Para acompanhar', 'Com sal parrillero.'],
    ['La Brava', '', 'Acém e costela (180 g), Gouda, pimento Padrón frito e molho picante fumado.', 1350, 'brava', B, 'Blend da casa', 'Grelhado a lenha.'],
    ['Montevideo', '', 'Borrego (180 g), Gouda, cebola grelhada e maionese de chimichurri.', 1500, 'montevideo', B, 'Seleção de borrego', 'Grelhado a lenha.'],
    ['La Mediterránea', '', 'Borrego (180 g), Gouda, tomate, rúcula e molho de iogurte cítrico.', 1500, 'mediterranea', B, 'Seleção de borrego', 'Grelhado a lenha.'],
    ['Pimentos Padrón', 'Dose de 100 g.', 'Pimentos Padrón fritos, flor de sal e azeite.', 450, 'padron', P],
    ['Vazia na Parrilla', 'Bife da vazia de 200 g grelhado na brasa.', 'Bife da vazia, molho chimichurri e batatas parrilleras.', 1550, 'vazia', P],
    ['Crème Brûlée de Milho Doce', 'Creme artesanal de milho doce com crosta de açúcar caramelizado.', '', 400, 'brulee', D],
    ['Sobremesa do Dia', 'Criação diária da True Munchies. Consulta a equipa para conhecer a sobremesa disponível.', '', 600, 'sobremesa-dia', D],
    ['Água 50 cl', '', '', 180, 'agua', W],
    ['Água das Pedras', 'Água com gás.', '', 220, 'pedras', W],
    ['Coca-Cola', '', '', 250, 'cola', W],
    ['Coca-Cola Zero', '', '', 250, 'cola-zero', W],
    ['Fanta', '', '', 250, 'fanta', W],
    ['7Up', '', '', 250, '7up', W],
    ['Ice Tea', '', '', 250, 'ice-tea', W],
    ['Compal', '', '', 250, 'compal', W],
    ['Cerveja Super Bock', '33 cl.', '', 250, 'super-bock', W],
    ['MUSA Psycho Pilsner', 'Cerveja artesanal MUSA.', '', 450, 'musa-pilsner', W],
    ['MUSA Born in the IPA', 'Cerveja artesanal MUSA.', '', 480, 'musa-ipa', W],
    ['Hambúrguer extra de carne', '', '', 350, 'extra-carne', X],
    ['Batatas simples', 'Porção de 150 g.', '', 250, 'batatas-simples', X],
    ['Trocar por Beyond Burger®', 'Substituição do hambúrguer da opção escolhida.', '', 200, 'troca-beyond', X],
    ['Bacon extra', '', '', 150, 'extra-bacon', X],
    ['Ovo estrelado', 'Um ovo.', '', 120, 'extra-ovo', X],
    ['Pimentos Padrón extra', '', '', 120, 'extra-padron', X],
    ['Queijo Gouda extra', '', '', 120, 'extra-gouda', X],
    ['Queijo vegan extra', '', '', 120, 'extra-vegan', X],
    ['Cebola caramelizada extra', '', '', 120, 'extra-cebola-caramelizada', X],
    ['Cebola grelhada extra', '', '', 120, 'extra-cebola-grelhada', X],
    ['Pickles extra', '', '', 80, 'extra-pickles', X],
    ['Tomate extra', '', '', 80, 'extra-tomate', X],
    ['Rúcula extra', '', '', 80, 'extra-rucula', X],
    ['Maionese de alho assado extra', '', '', 80, 'extra-maionese-alho', X],
    ['Maionese de chimichurri extra', '', '', 80, 'extra-maionese-chimi', X],
    ['Maionese picante extra', '', '', 80, 'extra-maionese-picante', X],
    ['Mostarda e mel extra', '', '', 80, 'extra-mostarda-mel', X],
    ['Molho BBQ extra', '', '', 80, 'extra-bbq', X],
    ['Chimichurri extra', '', '', 80, 'extra-chimichurri', X],
    ['Iogurte cítrico com hortelã extra', '', '', 80, 'extra-iogurte', X],
  ];
  return {
    items: menu.map(([name, description, ingredients, price, image, group, title, craft]) => ({
      name, description, ingredients, price, image, group, title: title ?? group, craft: craft ?? '',
      extra: group === X, burger: group === B,
    })),
    groups: [B, P, D, W, X],
  };
})();
