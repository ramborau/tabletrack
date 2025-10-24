import { PrismaClient, MenuType } from "@prisma/client";
import { readFileSync } from "fs";
import { join } from "path";

const prisma = new PrismaClient();

// Category to MenuType mapping
const categoryTypeMap: Record<string, MenuType> = {
  // FOOD categories
  "Starters": MenuType.FOOD,
  "Cheese & Fruit": MenuType.FOOD,
  "Salads": MenuType.FOOD,
  "Pizza": MenuType.FOOD,
  "Pasta": MenuType.FOOD,
  "Main": MenuType.FOOD,
  "Sides": MenuType.FOOD,
  "Dessert": MenuType.FOOD,

  // DRINKS categories
  "Vodka": MenuType.DRINKS,
  "Gin": MenuType.DRINKS,
  "Rum": MenuType.DRINKS,
  "Tequila": MenuType.DRINKS,
  "Scotch Whisky": MenuType.DRINKS,
  "American Whiskey": MenuType.DRINKS,
  "Irish Whiskey": MenuType.DRINKS,
  "Cognac And Brandy": MenuType.DRINKS,
  "Aperitifs": MenuType.DRINKS,
  "Liqueurs": MenuType.DRINKS,
  "Shots": MenuType.DRINKS,
  "Classic Cocktails": MenuType.DRINKS,
  "Signature Cocktails": MenuType.DRINKS,
  "Bottled Beer": MenuType.DRINKS,
  "White Wine": MenuType.DRINKS,
  "Red Wine": MenuType.DRINKS,
  "Rose Wine": MenuType.DRINKS,
  "Champagne": MenuType.DRINKS,
  "Prosecco": MenuType.DRINKS,
  "Sparkling Wine": MenuType.DRINKS,
  "Mocktails": MenuType.DRINKS,
  "Soft Drinks": MenuType.DRINKS,

  // SHISHA categories
  "Shisha Flavors": MenuType.SHISHA,
};

interface MenuItemJson {
  category: string;
  name: string;
  description: string;
  price: number;
}

async function seedMenu() {
  try {
    console.log("🍽️  Starting menu seeding...");

    // Read menu.json file
    const menuPath = join(process.cwd(), "menu.json");
    const menuData: MenuItemJson[] = JSON.parse(readFileSync(menuPath, "utf-8"));

    console.log(`📋 Found ${menuData.length} menu items to import`);

    // Delete existing menu items
    await prisma.menuItem.deleteMany({});
    console.log("🗑️  Cleared existing menu items");

    // Create menu items
    let imported = 0;
    const errors: string[] = [];

    for (const item of menuData) {
      try {
        const menuType = categoryTypeMap[item.category];

        if (!menuType) {
          errors.push(`Unknown category: ${item.category} for item: ${item.name}`);
          continue;
        }

        await prisma.menuItem.create({
          data: {
            name: item.name,
            description: item.description || null,
            price: item.price,
            category: item.category,
            type: menuType,
            isAvailable: true,
          },
        });

        imported++;

        // Progress indicator
        if (imported % 100 === 0) {
          console.log(`  ✓ Imported ${imported} items...`);
        }
      } catch (error) {
        errors.push(`Failed to import ${item.name}: ${error}`);
      }
    }

    console.log(`\n✅ Successfully imported ${imported} menu items!`);

    if (errors.length > 0) {
      console.log(`\n⚠️  Errors encountered (${errors.length}):`);
      errors.forEach((err) => console.log(`  - ${err}`));
    }

    // Display summary by type
    const foodCount = await prisma.menuItem.count({ where: { type: MenuType.FOOD } });
    const drinksCount = await prisma.menuItem.count({ where: { type: MenuType.DRINKS } });
    const shishaCount = await prisma.menuItem.count({ where: { type: MenuType.SHISHA } });

    console.log("\n📊 Menu Summary:");
    console.log(`  🍽️  Food items: ${foodCount}`);
    console.log(`  🍹 Drinks items: ${drinksCount}`);
    console.log(`  🌬️  Shisha flavors: ${shishaCount}`);
    console.log(`  📝 Total: ${foodCount + drinksCount + shishaCount}`);

  } catch (error) {
    console.error("❌ Error seeding menu:", error);
    throw error;
  } finally {
    await prisma.$disconnect();
  }
}

seedMenu()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
