import React from 'react'
import { NavLink } from 'react-router-dom';

export default function Modal({isOpen, setIsOpen}) {
    if(!isOpen) return null;
  return (
    <div>
        <div className="modal" tabIndex="-1" role="dialog"  style={{ display: 'block' }}>
            <div className="modal-dialog" role="document">
                <div className="modal-content">
                <div className="modal-header">
                    <h5 className="modal-title">Modal title</h5>
                </div>
                <div className="modal-body">
                    <p>Order Placed</p>
                    <p>Please check your orders 
                        <NavLink to={"/orders"}> here.</NavLink></p>
                </div>
                <div className="modal-footer">
                    <button type="button" className="btn btn-secondary" data-dismiss="modal" onClick={() => setIsOpen(false)}>Ok</button>
                </div>
                </div>
            </div>
        </div>
    </div>
  )
}
