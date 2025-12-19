import { Component } from '@angular/core';
import { IonHeader, IonToolbar, IonTitle, IonContent, IonInput, IonButton, IonGrid, IonRow, IonCol, IonIcon, IonCard, IonLabel, IonCardContent, IonItem, IonCardHeader, IonTabs, IonTabBar, IonTabButton, IonTab, IonCardTitle, IonButtons, AlertController, ToastController, IonList, IonBadge } from '@ionic/angular/standalone';
import { FormsModule } from '@angular/forms';
import { addIcons } from 'ionicons';
import { trashOutline, createOutline, addCircleOutline, listOutline, logOutOutline, searchOutline, statsChartOutline, alertCircleOutline, trendingUpOutline, cubeOutline, notificationsOutline, chevronForward, saveOutline, personOutline, lockClosedOutline, logInOutline, addOutline, pricetagOutline, layersOutline, cashOutline, cloudUploadOutline, closeOutline, warning, flashOutline, chevronBackOutline } from 'ionicons/icons';

addIcons({
  'log-in-outline': logInOutline,
  'chevron-back-outline': chevronBackOutline,
  'flash-outline': flashOutline,
  'warning': warning,
  'close-outline': closeOutline,
  'add-outline': addOutline,
  'pricetag-outline': pricetagOutline,
  'layers-outline': layersOutline,
  'cash-outline': cashOutline,
  'cloud-upload-outline': cloudUploadOutline,
  'person-outline': personOutline,
  'lock-closed-outline': lockClosedOutline,
  'save-outline': saveOutline,
  'trash-outline': trashOutline,
  'create-outline': createOutline,
  'add-circle-outline': addCircleOutline,
  'list-outline': listOutline,
  'log-out-outline': logOutOutline,
  'search-outline': searchOutline,
  'stats-chart-outline': statsChartOutline,
  'alert-circle-outline': alertCircleOutline,
  'trending-up-outline': trendingUpOutline,
  'cube-outline': cubeOutline,
  'notifications-outline': notificationsOutline,
  'chevron-forward': chevronForward
});

interface Item {
  id: number;
  name: string;
  quantity: number;
  price: number;
}

@Component({
  selector: 'app-home',
  templateUrl: 'home.page.html',
  styleUrls: ['home.page.scss'],
  standalone: true,
  imports: [ IonBadge, IonList, IonButtons, IonCardTitle, IonTab, IonTabs, IonTabBar, IonTabButton, IonCardHeader, IonItem, IonCardContent, IonLabel, IonCard, IonIcon, IonHeader, IonToolbar, IonTitle, IonContent, IonInput, IonButton, IonGrid, IonRow, IonCol, FormsModule],
})
export class HomePage {

  // Edward Nelson N. Salvador

  inventory: Item[] = [];
  filteredInventory: Item[] = [];
  lastId: number = 0;

  searchTerm = '';
  newName = '';
  newQuantity: number | null = null;
  newPrice: number | null = null;

  editingId: number | null = null;
  editName = '';
  editQuantity: number | null = null;
  editPrice: number | null = null;

  isLoggedIn = false;
  loginUsername = '';
  loginPassword = '';
  loginError = false;
  validUser = { username: 'admin', password: 'admin123' };

  totalValue = 0;
  totalQuantity = 0;
  totalItems = 0;
  lowStock = 0;
  highStock = 0;

  isShowingLowStock: boolean = false;

  constructor(
    private alertController: AlertController,
    private toastController: ToastController
  ) {
    this.loadFromStorage();
    if (localStorage.getItem('logged_in') === 'true') {
      this.isLoggedIn = true;
    }
  }


  async showToast(message: string, color: string = 'success') {
    const toast = await this.toastController.create({
      message,
      duration: 2000,
      position: 'top',
      color,
    });
    await toast.present();
  }

  loadFromStorage() {
    const data = localStorage.getItem('inventory');
    const idData = localStorage.getItem('inventory_last_id');
    if (data) this.inventory = JSON.parse(data);
    if (idData) this.lastId = Number(idData);
    this.filterList();
    this.calculateDashboardStats();
  }

  saveToStorage() {
    localStorage.setItem('inventory', JSON.stringify(this.inventory));
    localStorage.setItem('inventory_last_id', String(this.lastId));
    this.filterList();
    this.calculateDashboardStats();
  }

  filterList() {
    const term = this.searchTerm.toLowerCase();
    if (!term) {
      this.filteredInventory = [...this.inventory];
    } else {
      this.filteredInventory = this.inventory.filter(item =>
        item.name.toLowerCase().includes(term)
      );
    }
  }

  calculateDashboardStats() {
    this.totalItems = this.inventory.length;
    this.totalValue = 0;
    this.totalQuantity = 0;
    this.lowStock = 0;
    this.highStock = 0;

    this.inventory.forEach(item => {
      this.totalValue += (item.price * item.quantity);
      this.totalQuantity += item.quantity;
      if (item.quantity <= 50) {
        this.lowStock++;
      } else {
        this.highStock++;
      }
    });
  }

  async addItem() {
    if (!this.newName || this.newQuantity == null || this.newPrice == null) return;
    
    const qty = Number(this.newQuantity);
    const price = Number(this.newPrice);

    const alert = await this.alertController.create({
      header: 'Confirm Add',
      message: `Add "${this.newName}" to inventory?`,
      buttons: [
        { text: 'Cancel', role: 'cancel' },
        {
          text: 'Add',
          handler: async () => {
            const existingItem = this.inventory.find(
              item => item.name.toLowerCase() === this.newName.toLowerCase()
            );
            if (existingItem) {
              existingItem.quantity += qty;
              existingItem.price = price;
              await this.showToast('Item updated.', 'warning');
            } else {
              this.lastId++;
              this.inventory.push({
                id: this.lastId,
                name: this.newName,
                quantity: qty,
                price: price,
              });
              await this.showToast('Item added.');
            }
            this.newName = '';
            this.newQuantity = null;
            this.newPrice = null;
            this.saveToStorage();
          },
        },
      ],
    });
    await alert.present();
  }

  async deleteItem(id: number) {
    const alert = await this.alertController.create({
      header: 'Confirm Delete',
      message: 'Delete this item?',
      buttons: [
        { text: 'Cancel', role: 'cancel' },
        {
          text: 'Delete',
          role: 'destructive',
          handler: () => {
            this.inventory = this.inventory.filter(i => i.id !== id);
            this.saveToStorage();
            this.showToast('Item deleted', 'danger');
          },
        },
      ],
    });
    await alert.present();
  }

  startEdit(item: Item) {
    this.editingId = item.id;
    this.editName = item.name;
    this.editQuantity = item.quantity;
    this.editPrice = item.price;
  }

  async quickRestockItem(item: Item) {
    const alert = await this.alertController.create({
      header: `Restock ${item.name}`,
      inputs: [
        {
          name: 'amount',
          type: 'number',
          placeholder: 'Amount to add',
          value: ''
        }
      ],
      buttons: [
        { text: 'Cancel', role: 'cancel' },
        {
          text: 'Add Stock',
          handler: (data) => {
            const amount = Number(data.amount);
            if (amount > 0) {
              const idx = this.inventory.findIndex(i => i.id === item.id);
              if (idx > -1) {
                this.inventory[idx].quantity += amount;
                this.saveToStorage();
                this.showToast(`Added ${amount} to ${item.name}`);
                
                if (this.lowStock === 0) {
                  this.isShowingLowStock = false;
                }
              }
            }
          }
        }
      ]
    });
    await alert.present();
  }

  async saveEdit() {
    if (this.editingId != null && this.editName && this.editQuantity != null && this.editPrice != null) {
      const index = this.inventory.findIndex(i => i.id === this.editingId);
      if (index > -1) {
        this.inventory[index].name = this.editName;
        this.inventory[index].quantity = Number(this.editQuantity);
        this.inventory[index].price = Number(this.editPrice);
      }
      this.cancelEdit();
      this.saveToStorage();
      await this.showToast('Item updated');
    }
  }

  cancelEdit() {
    this.editingId = null;
    this.editName = '';
    this.editQuantity = null;
    this.editPrice = null;
  }


  // Mark John Paul M. Elvambuena
  async login() {
    if (this.loginUsername === this.validUser.username && this.loginPassword === this.validUser.password) {
      this.isLoggedIn = true;
      this.loginError = false;
      localStorage.setItem('logged_in', 'true');
      await this.showToast('Login Successful');
    } else {
      this.loginError = true;
    }
  }

  async logout() {
    const alert = await this.alertController.create({
      header: 'Confirm Logout',
      message: 'Log out?',
      buttons: [
        { text: 'Cancel', role: 'cancel' },
        {
          text: 'Logout',
          role: 'destructive',
          handler: () => {
            this.isLoggedIn = false;
            localStorage.removeItem('logged_in');
            this.showToast('Logged out', 'warning');
          },
        },
      ],
    });
    await alert.present();
  }

  // Edward Nelson N. Salvador

  async showRestockModal() {
    if (this.lowStock === 0) {
      await this.showToast('All items are sufficiently stocked.', 'success');
      return;
    }
    this.isShowingLowStock = true;
  }

  async bulkRestock() {
    const lowStockCount = this.inventory.filter(i => i.quantity <= 50).length;
    const alert = await this.alertController.create({
      header: 'Bulk Restock',
      message: `Add 50 units to all ${lowStockCount} low stock items?`,
      buttons: [
        { text: 'Cancel', role: 'cancel' },
        {
          text: 'Confirm',
          handler: () => {
            this.inventory.forEach(item => {
              if (item.quantity <= 50) item.quantity += 50;
            });
            this.saveToStorage();
            this.isShowingLowStock = false;
            this.showToast('Bulk restock complete');
          }
        }
      ]
    });
    await alert.present();
  }
}